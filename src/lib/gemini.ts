// The app's single Gemini client. Import it with:
//   import { gemini, GEMINI_MODEL } from "@/lib/gemini";
// SERVER ONLY: it holds the API key. Anyone with the key could use up our
// free quota, so it must never reach the browser.
import "server-only";
import { GoogleGenAI } from "@google/genai";

// The model every Gemini call uses, kept in one place so switching models is
// a one-line change. On 2026-11-29 the newer 3.7 and 3.8 flash models were
// overloaded on the free tier (503 "high demand"), while 3.6 answered every
// time. Check with: npm run check:gemini -- <model name>
// Keep scripts/check-gemini.mts's default the same.
export const GEMINI_MODEL = "gemini-3.6-flash";

// The package could also find GEMINI_API_KEY in process.env by itself, but
// checking it here gives a clear error message instead of a confusing one
// on the first request.
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not set. Add it to .env.local.");
}

export const gemini = new GoogleGenAI({ apiKey });
