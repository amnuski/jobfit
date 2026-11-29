// POST /api/match: compares one of your CVs with a job description and saves
// the result. Body (JSON): { "cvId": "...", "jobDescription": "..." }.
// Reply: 201 { "id": "<match id>" }, or an error { "error": "..." }.
import * as z from "zod";
import { getUser } from "@/lib/session";
import { isUuid } from "@/lib/ids";
import { getCvContent } from "@/lib/cv/queries";
import { analyzeMatch, type AnalyzedMatch } from "@/lib/match/analyze";
import { MatchError, type MatchErrorCode } from "@/lib/match/errors";
import { countAllMatchesToday, countMatchesToday, createMatch } from "@/lib/match/queries";
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MAX_MATCHES_PER_DAY,
  MAX_MATCHES_PER_DAY_TOTAL,
  MIN_JOB_DESCRIPTION_LENGTH,
} from "@/lib/match/limits";

// Route segment config: allow this route to run for up to 90 seconds. Gemini
// can take up to a minute when the first model is busy (analyze.ts), and
// hosts like Vercel stop routes that run longer than their limit.
export const maxDuration = 90;

// The request body must look exactly like this. Checking it with zod (as we
// did with Gemini's reply) means the code below can trust its types.
const requestSchema = z.object({
  // .refine() adds our own check: the function must return true.
  cvId: z.string().refine(isUuid, "Choose one of your CVs."),
  jobDescription: z
    .string()
    .trim() // remove spaces at both ends BEFORE checking the length
    .min(MIN_JOB_DESCRIPTION_LENGTH, "Please paste the full job description.")
    .max(MAX_JOB_DESCRIPTION_LENGTH, "This job description is too long."),
});

// Which HTTP status each MatchError becomes:
//   503 Service Unavailable: Gemini is overloaded, try later
//   429 Too Many Requests:   the free quota is used up
//   502 Bad Gateway:         the service behind us sent a broken reply
//   422 Unprocessable:       the request was understood but can't be used
const STATUS_FOR: Record<MatchErrorCode, number> = {
  busy: 503,
  "rate-limited": 429,
  "bad-reply": 502,
  "no-skills": 422,
};

export async function POST(request: Request) {
  // 1. Who is asking?
  const user = await getUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  // 2. Read and check the body. request.json() throws on invalid JSON.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the request as JSON." }, { status: 400 });
  }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    // issues = the list of problems zod found; show the first one.
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { cvId, jobDescription } = parsed.data;

  // 3. Daily limits, checked before the (slow, quota-using) Gemini call:
  //    yours, and everyone's together (all users share one Gemini quota).
  //    Promise.all runs both counts at the same time.
  const [usedByYou, usedByEveryone] = await Promise.all([
    countMatchesToday(user.id),
    countAllMatchesToday(),
  ]);
  if (usedByYou >= MAX_MATCHES_PER_DAY) {
    return Response.json(
      { error: `You've used all ${MAX_MATCHES_PER_DAY} matches for today. Please try again tomorrow.` },
      { status: 429 },
    );
  }
  if (usedByEveryone >= MAX_MATCHES_PER_DAY_TOTAL) {
    return Response.json(
      { error: "JobFit has reached today's free limit for everyone. Please try again tomorrow." },
      { status: 429 },
    );
  }

  // 4. The CV, only if it's yours.
  const cvText = await getCvContent(user.id, cvId);
  if (cvText === null) {
    return Response.json({ error: "CV not found." }, { status: 404 });
  }

  // 5. Ask Gemini (via our whole Step 6 pipeline).
  let analyzed: AnalyzedMatch;
  try {
    analyzed = await analyzeMatch({ cvText, jobDescription, fullName: user.name });
  } catch (error) {
    if (error instanceof MatchError) {
      return Response.json({ error: error.message }, { status: STATUS_FOR[error.code] });
    }
    throw error; // a real bug: Next replies 500 and logs it
  }

  // 6. Save it. userId comes from the session, never from the request body.
  const saved = await createMatch({
    userId: user.id,
    cvId,
    jobTitle: analyzed.jobTitle,
    company: analyzed.company,
    jobDescription,
    score: analyzed.score,
    result: analyzed.result,
    model: analyzed.model,
  });

  return Response.json({ id: saved.id }, { status: 201 });
}
