// Turns Gemini's checked reply into our final MatchResult. Gemini only
// LISTS skills; this file decides what to trust and calculates the score:
//   1. Evidence check: a skill only counts as "you have it" if Gemini's
//      quote really appears in the CV. Otherwise it becomes a gap.
//   2. Score: a fixed formula, so the same skills always give the same score
//      and you can explain exactly how it was worked out.
// No network or database here, so it's quick and easy to test.
import type { RedactionCounts } from "@/lib/cv/redact";
import type { MatchedSkill, MatchResult, SkillGap, SkillImportance } from "./types";
import type { GeminiReply } from "./reply";
import { MatchError } from "./errors";

// --- 1. Evidence check ---

// Makes text easy to compare: lowercase, and every run of characters that
// aren't letters or digits (spaces, line breaks, commas, bullets, quotes)
// becomes a single space. PDFs often add odd spacing and line breaks, and
// Gemini may drop a bullet "•"; neither should make a real quote fail.
// NFKC turns look-alike characters into one form (e.g. the "ﬁ" ligature
// some PDFs use becomes "fi").
export function normalizeForSearch(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

// True if the quote appears in the text as whole words, in the same order.
export function isQuoteInText(quote: string, text: string): boolean {
  const normalizedQuote = normalizeForSearch(quote);
  if (normalizedQuote === "") {
    return false; // an empty quote proves nothing
  }
  // Spaces around both = whole words only: the quote "java" must not be
  // found inside "javascript".
  return ` ${normalizeForSearch(text)} `.includes(` ${normalizedQuote} `);
}

// The first line of the text that contains the phrase as whole words, or
// null. Used as a backup proof when Gemini's quote is a little off: testing
// showed it sometimes "quotes" React slightly wrongly although "React" is
// plainly in the CV.
export function findLineContaining(phrase: string, text: string): string | null {
  for (const line of text.split("\n")) {
    if (isQuoteInText(phrase, line)) {
      return line.trim();
    }
  }
  return null;
}

// The proof that the CV shows a skill Gemini says it has: Gemini's own quote
// if it's really in the CV, otherwise the CV line that names the skill.
// null = no proof, so the claim isn't trusted.
function findEvidence(skill: GeminiReply["skills"][number], cvText: string): string | null {
  if (isQuoteInText(skill.evidence, cvText)) {
    return skill.evidence;
  }
  return findLineContaining(skill.name, cvText);
}

// --- 2. Score ---

// Required skills count twice as much as nice-to-have ones.
const WEIGHTS: Record<SkillImportance, number> = { required: 2, "nice-to-have": 1 };

// Score = weight of the skills you have ÷ weight of all the skills, as 0-100.
// Example: 3 required (have 2) and 2 nice-to-have (have 1):
//   (2×2 + 1×1) ÷ (3×2 + 2×1) = 5 ÷ 8 = 62.5 → 63.
export function calculateScore(have: MatchedSkill[], gaps: SkillGap[]): number {
  const { earned, total } = countPoints(have, gaps);
  if (total === 0) {
    return 0; // avoid dividing by zero
  }
  return Math.round((earned / total) * 100);
}

// The points behind the score, also shown on the result page ("You have 7 of
// 17 points") so the score can be explained.
export function countPoints(
  have: MatchedSkill[],
  gaps: SkillGap[],
): { earned: number; total: number } {
  // reduce() walks the array, carrying a running total (`sum`, starting at 0).
  const earned = have.reduce((sum, skill) => sum + WEIGHTS[skill.importance], 0);
  const missed = gaps.reduce((sum, skill) => sum + WEIGHTS[skill.importance], 0);
  return { earned, total: earned + missed };
}

// --- 3. Putting it together ---

// Maximum lengths for text we save, so one strange reply can't fill the
// database or break the page layout.
const MAX_LENGTH = { name: 80, evidence: 300, tip: 300, summary: 400, title: 120 };

// Trims spaces and cuts long text, ending it with "…".
function clip(text: string, maxLength: number): string {
  const trimmed = text.trim();
  return trimmed.length > maxLength ? `${trimmed.slice(0, maxLength - 1)}…` : trimmed;
}

// What processReply gives back: the fields of a match row we work out here.
export type ProcessedMatch = {
  jobTitle: string;
  company: string | null; // null = the ad didn't say
  score: number;
  result: MatchResult;
};

export function processReply(
  reply: GeminiReply,
  cvText: string, // the REDACTED text, i.e. exactly what Gemini saw
  redacted: RedactionCounts,
): ProcessedMatch {
  const skillsYouHave: MatchedSkill[] = [];
  const gaps: SkillGap[] = [];
  // A Set holds each value only once: used to skip duplicate skills.
  const seen = new Set<string>();

  for (const skill of reply.skills) {
    const name = clip(skill.name, MAX_LENGTH.name);
    const key = name.toLowerCase();
    if (name === "" || seen.has(key)) {
      continue; // skip empty names and duplicates
    }
    seen.add(key);

    // Only look for proof when Gemini says the CV has the skill.
    const evidence = skill.inCv ? findEvidence(skill, cvText) : null;

    if (evidence !== null) {
      // Claimed AND proven by the CV's own text.
      skillsYouHave.push({
        name,
        importance: skill.importance,
        evidence: clip(evidence, MAX_LENGTH.evidence),
      });
    } else if (skill.inCv) {
      // Claimed, but neither the quote nor the skill's name is in the CV: we
      // don't trust it. It's still useful advice, because a skill that's hard
      // to find is hard for recruiters to see too.
      gaps.push({
        name,
        importance: skill.importance,
        howToClose: `Your CV may not show this clearly. Add a line naming ${name} and how you used it.`,
        reason: "evidence-not-found",
      });
    } else {
      gaps.push({
        name,
        importance: skill.importance,
        howToClose: clip(skill.howToClose, MAX_LENGTH.tip),
        reason: "not-in-cv",
      });
    }
  }

  // Nothing to compare: probably not a real job ad.
  if (skillsYouHave.length === 0 && gaps.length === 0) {
    throw new MatchError("no-skills");
  }

  const company = clip(reply.company, MAX_LENGTH.title);
  return {
    // `||` falls back when the title is an empty string.
    jobTitle: clip(reply.jobTitle, MAX_LENGTH.title) || "Untitled job",
    company: company || null,
    score: calculateScore(skillsYouHave, gaps),
    result: {
      summary: clip(reply.summary, MAX_LENGTH.summary),
      skillsYouHave,
      gaps,
      redacted,
    },
  };
}
