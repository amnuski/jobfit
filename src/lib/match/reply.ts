// The exact shape Gemini must reply in, written ONCE with zod and used twice:
//   1. converted to a JSON Schema and sent to Gemini, which then replies in
//      that shape ("structured output"), and
//   2. used to CHECK the reply, because anything from outside our code
//      (users, APIs, AI models) is untrusted until checked.
// The .describe() texts are sent to Gemini too: they explain each field.
import * as z from "zod";
import { MatchError } from "./errors";

// Also stops a huge job ad from producing an endless list.
export const MAX_SKILLS = 30;

const skillSchema = z.object({
  name: z.string().describe("The skill, named the way the job description names it."),
  // z.enum = only these exact strings are allowed.
  importance: z
    .enum(["required", "nice-to-have"])
    .describe("required = must have; nice-to-have = preferred, a plus or a bonus."),
  inCv: z.boolean().describe("true only if the CV clearly shows this skill."),
  evidence: z
    .string()
    .describe("If inCv is true: a phrase copied exactly from the CV. Otherwise an empty string."),
  howToClose: z
    .string()
    .describe("If inCv is false: one short, practical tip. Otherwise an empty string."),
});

export const geminiReplySchema = z.object({
  jobTitle: z.string().describe("The job title from the job description."),
  company: z
    .string()
    .describe("The company name, or an empty string if the job description doesn't say."),
  summary: z.string().describe('One honest sentence to the candidate, starting with "You".'),
  // .max() becomes "maxItems" in the JSON Schema, which Gemini respects.
  skills: z.array(skillSchema).max(MAX_SKILLS),
});

// z.infer turns the schema into a normal TypeScript type, so the shape is
// written once and the type can never drift away from the check.
// `typeof geminiReplySchema` = "the type of this variable".
export type GeminiReply = z.infer<typeof geminiReplySchema>;

// The JSON Schema we send to Gemini. Gemini supports only part of JSON Schema
// and doesn't list "$schema" (which names the JSON Schema version), so we
// remove that key.
const jsonSchema = z.toJSONSchema(geminiReplySchema);
delete jsonSchema.$schema;
export const geminiReplyJsonSchema = jsonSchema;

// Turns Gemini's raw text into a checked GeminiReply, or throws a MatchError.
// `string | undefined` because the SDK's response.text can be undefined
// (for example when the reply was blocked).
export function parseReply(rawText: string | undefined): GeminiReply {
  if (!rawText) {
    throw new MatchError("bad-reply");
  }

  // `unknown` = "could be anything": TypeScript won't let us use it until we
  // check it. (JSON.parse normally returns `any`, which skips all checks.)
  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new MatchError("bad-reply"); // not valid JSON at all
  }

  // safeParse doesn't throw: it returns { success: true, data } or
  // { success: false, error }. Missing fields, wrong types or a made-up
  // importance like "maybe" all fail here.
  const parsed = geminiReplySchema.safeParse(data);
  if (!parsed.success) {
    throw new MatchError("bad-reply");
  }
  return parsed.data; // now fully typed as GeminiReply
}
