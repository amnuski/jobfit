// Health check: `npm run check:gemini` proves the app can reach Gemini.
// Like check-db.mts, it runs outside Next.js with `node --env-file=.env.local`,
// so it creates its own client instead of importing src/lib/gemini.ts (that
// file uses "server-only" and the @/ path alias, which plain Node can't load).
// The test prompt contains no personal data.
import { GoogleGenAI } from "@google/genai";

// Keep the default the same as GEMINI_MODEL in src/lib/gemini.ts.
// To try another model: npm run check:gemini -- gemini-3.5-flash
// (process.argv = ["node", "script path", ...your arguments], so the first
// argument you type is process.argv[2].)
const MODEL = process.argv[2] ?? "gemini-3.6-flash";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not set. Add it to .env.local.");
}

const ai = new GoogleGenAI({ apiKey });

// 1. Which "flash" models can this key use? Listing models is free: it
//    doesn't count against the free tier's daily request limit.
//    models.list() returns a Pager: `for await` walks through every page of
//    results, fetching the next page from Google when it reaches the end.
const flashModels: string[] = [];
for await (const model of await ai.models.list()) {
  // `?.` (optional chaining): supportedActions may be missing (undefined),
  // and then the whole expression is undefined instead of crashing.
  const canGenerate = model.supportedActions?.includes("generateContent");
  if (canGenerate && model.name?.includes("flash")) {
    // Names come back as "models/gemini-...", the API wants just "gemini-...".
    flashModels.push(model.name.replace("models/", ""));
  }
}
console.log("Flash models this key can use:");
console.log(flashModels.map((name) => `  ${name}`).join("\n"));

// 2. Send one tiny prompt to the model we chose.
const response = await ai.models.generateContent({
  model: MODEL,
  contents: "Reply with exactly this sentence: JobFit can reach Gemini.",
});

console.log(`\nModel: ${MODEL}`);
console.log("Reply:", response.text); // the reply as plain text
// usageMetadata says how many tokens (word pieces) the request used.
console.log("Tokens used:", response.usageMetadata?.totalTokenCount);
