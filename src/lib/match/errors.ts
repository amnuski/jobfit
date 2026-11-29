// The ways a match can fail that are NOT bugs in our code, each with a
// message we can show the user. Same idea as CvFileError in cv/extract.ts.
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
