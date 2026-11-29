// Compares a CV with a job description using Gemini. The whole pipeline:
//   1. hide contact details        (cv/redact.ts)
//   2. build the prompt            (prompt.ts)
//   3. call Gemini, switching to the fallback model if it's busy  (this file)
//   4. check the reply's shape     (reply.ts)
//   5. check evidence, score it    (process.ts)
// SERVER ONLY: it uses the Gemini API key.
import "server-only";
import { ApiError, ThinkingLevel } from "@google/genai";
import { gemini, GEMINI_FALLBACK_MODEL, GEMINI_MODEL } from "@/lib/gemini";
import { redactContactDetails } from "@/lib/cv/redact";
import { buildPrompt, SYSTEM_INSTRUCTION } from "./prompt";
import { geminiReplyJsonSchema, parseReply } from "./reply";
import { processReply, type ProcessedMatch } from "./process";
import { MatchError } from "./errors";

// Tried in this order. If the first is busy or out of free quota, the second
// gets a chance. (`as const` makes the list read-only.)
const MODELS = [GEMINI_MODEL, GEMINI_FALLBACK_MODEL] as const;
const RETRY_DELAY_MS = 2000; // pause 2 s before trying the next model
// Give up on one model after 30 s (_ is just a digit separator). A normal
// answer takes 5-15 s; in testing an overloaded model sometimes never
// answered, and waiting 90 s for it made the whole match take 98 s.
// Worst case now: 30 s + 2 s pause + 30 s = about a minute.
const TIMEOUT_MS = 30_000;

// The result plus which model made it (saved in match.model).
// `&` combines two object types into one with the fields of both.
export type AnalyzedMatch = ProcessedMatch & { model: string };

export async function analyzeMatch(input: {
  cvText: string;
  jobDescription: string;
  fullName: string; // the account's name, removed from the CV before sending
}): Promise<AnalyzedMatch> {
  const redacted = redactContactDetails(input.cvText, { fullName: input.fullName });
  const { text, model } = await callGemini(buildPrompt(redacted.text, input.jobDescription));
  const reply = parseReply(text);
  // The evidence check uses the redacted text: that's what Gemini saw and
  // quoted from.
  return { ...processReply(reply, redacted.text, redacted.counts), model };
}

// Sends the prompt and returns Gemini's raw reply plus the model that answered.
async function callGemini(prompt: string): Promise<{ text: string | undefined; model: string }> {
  // Remembers why the last model failed, to pick the right error at the end.
  let lastProblem: "busy" | "rate-limited" = "busy";

  // .entries() gives [index, value] pairs, so we know which attempt this is.
  for (const [index, model] of MODELS.entries()) {
    if (index > 0) {
      await wait(RETRY_DELAY_MS);
    }
    try {
      const response = await gemini.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          // Structured output: reply with JSON in exactly this shape.
          responseMimeType: "application/json",
          responseJsonSchema: geminiReplyJsonSchema,
          // Gemini 3 models "think" before answering. LOW is faster and uses
          // fewer tokens; listing and comparing skills doesn't need deep
          // reasoning, and our own code does the checking and scoring.
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          // Cancels the request if it takes longer than TIMEOUT_MS.
          abortSignal: AbortSignal.timeout(TIMEOUT_MS),
        },
      });
      return { text: response.text, model };
    } catch (error) {
      const problem = classifyError(error);
      if (problem === "other") {
        // Unexpected (e.g. 400 = we sent something wrong): a bug to fix, not
        // to retry. It shows up as a 500 and in the server logs.
        throw error;
      }
      lastProblem = problem; // busy or out of quota: try the next model
    }
  }

  // Every model failed with a temporary problem.
  throw new MatchError(lastProblem);
}

// Sorts an error from the Gemini call into what we should do about it.
function classifyError(error: unknown): "busy" | "rate-limited" | "other" {
  if (error instanceof ApiError) {
    if (error.status === 429) return "rate-limited"; // 429 = Too Many Requests (quota used up)
    if (error.status >= 500) return "busy"; // 503 = overloaded ("high demand")
    return "other";
  }
  // The connection failed or dropped ("fetch failed", which we saw in Steps
  // 3 and 6), or our timeout fired (a DOMException named TimeoutError).
  if (error instanceof TypeError && error.message === "fetch failed") return "busy";
  if (error instanceof DOMException && error.name === "TimeoutError") return "busy";
  return "other";
}

// Pauses for `ms` milliseconds. setTimeout uses callbacks, so we wrap it in
// a Promise to be able to `await` it.
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
