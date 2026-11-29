// Limits for matching, shared by the server (which enforces them) and the
// form (which shows them). No server code here, so the browser may import it.

// A real job ad is longer than this; shorter text is probably a mistake.
export const MIN_JOB_DESCRIPTION_LENGTH = 100;

// About 2,500 words. Keeps each Gemini request (and its token use) bounded.
export const MAX_JOB_DESCRIPTION_LENGTH = 15_000;

// Keeps us well inside Gemini's free daily quota. Counted over the last 24
// hours, from the saved matches (failed attempts aren't saved, so they don't
// count).
export const MAX_MATCHES_PER_DAY = 10;
