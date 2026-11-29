// The shape of a finished match result: what we SAVE and SHOW.
// This is our own processed version, not Gemini's raw reply. Gemini's reply
// is untrusted input and is checked separately (in Step 6) before we turn it
// into this shape.
// Type-only file: it contains no code that runs, so both server and browser
// files may import it.
import type { RedactionCounts } from "@/lib/cv/redact";

// A union of two literal strings: importance can only be one of these.
export type SkillImportance = "required" | "nice-to-have";

// A skill the job asks for that the CV shows.
export type MatchedSkill = {
  name: string; // e.g. "React"
  importance: SkillImportance;
  // A short quote from the CV proving it. We check that this quote really is
  // in the CV, so Gemini can't invent skills you don't have.
  evidence: string;
};

// A skill the job asks for that the CV doesn't show.
export type SkillGap = {
  name: string;
  importance: SkillImportance;
  howToClose: string; // a short, practical suggestion
  // Why it's a gap:
  //  "not-in-cv"          = Gemini found nothing about it in the CV
  //  "evidence-not-found" = Gemini said you have it, but neither its quote
  //                         nor the skill's name is in your CV, so we don't
  //                         trust that claim
  reason: "not-in-cv" | "evidence-not-found";
};

export type MatchResult = {
  summary: string; // one sentence, e.g. "Strong on the core skills, light on testing"
  skillsYouHave: MatchedSkill[]; // Type[] = an array of that type
  gaps: SkillGap[];
  redacted: RedactionCounts; // what was hidden before sending to Gemini
};
