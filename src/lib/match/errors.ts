// The ways a match can fail that are NOT bugs in our code, each with a
// message we can show the user. Same idea as CvFileError in cv/extract.ts.
import { ApiError } from "@google/genai";

export type MatchErrorCode = "busy" | "rate-limited" | "bad-reply" | "no-skills";

// Record<Keys, Value> = an object with exactly these keys, each holding a
// Value. If we add a new code above and forget its message here, TypeScript
// shows a red error.
const MESSAGES: Record<MatchErrorCode, string> = {
  busy: "Gemini is busy right now. Please try again in a minute.",
  "rate-limited": "The free Gemini limit has been reached for now. Please try again later.",
  "bad-reply": "Gemini's answer couldn't be read. Please try again.",
  "no-skills":
    "No skills or requirements were found in this job description. Please paste the full job ad.",
};

export class MatchError extends Error {
  code: MatchErrorCode;

  // Only the code is needed: the message is looked up from MESSAGES, so the
  // same problem always gets the same wording.
  constructor(code: MatchErrorCode) {
    super(MESSAGES[code]);
    this.name = "MatchError";
    this.code = code;
  }
}

// Sorts an error from a Gemini call into what analyze.ts should do about it:
//   "busy"         = temporary: try the next model
//   "rate-limited" = this model's free quota is used up: try the next model
//   "other"        = unexpected, e.g. a bug in our request: don't retry
// It lives here (not in the server-only analyze.ts) so tests can check it.
export function classifyError(error: unknown): "busy" | "rate-limited" | "other" {
  if (error instanceof ApiError) {
    if (error.status === 429) return "rate-limited"; // 429 = Too Many Requests (quota used up)
    if (error.status >= 500) return "busy"; // 503 = overloaded ("high demand")
    return "other"; // e.g. 400 = we sent something wrong
  }
  // The connection failed or dropped ("fetch failed", seen in testing).
  if (error instanceof TypeError && error.message === "fetch failed") return "busy";
  // Our 30 s timeout fired. Depending on where it's caught, the error is
  // named "TimeoutError" or "AbortError" ("This operation was aborted").
  // Testing showed the Gemini package gives AbortError, which the first
  // version of this check missed (a timeout then became a 500 error page).
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return "busy";
  }
  return "other";
}
