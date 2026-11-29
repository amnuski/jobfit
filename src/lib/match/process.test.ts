// Tests for the evidence check, the score formula and processReply.
// They use fake Gemini replies, so they need no network and cost nothing.
import { describe, expect, it } from "vitest";
import { calculateScore, findLineContaining, isQuoteInText, processReply } from "./process";
import type { GeminiReply } from "./reply";
import type { MatchedSkill, SkillGap } from "./types";

// A fictional CV, like the text extractCvText gives (odd line breaks included).
const CV = `[name removed]
Junior Web Developer
Skills: JavaScript, React,   Git
• Built a booking dashboard in
React and TypeScript for a local gym.`;

const NO_REDACTIONS = { emails: 0, phones: 0, links: 0, names: 0 };

// "Test data builder": a fake skill with sensible defaults. `Partial<T>`
// makes every field of T optional, so a test only writes the fields it
// cares about, and `...overrides` replaces the defaults with them.
type FakeSkill = GeminiReply["skills"][number]; // the type of one array item
function skill(overrides: Partial<FakeSkill>): FakeSkill {
  return {
    name: "React",
    importance: "required",
    inCv: false,
    evidence: "",
    howToClose: "",
    ...overrides,
  };
}

function reply(skills: FakeSkill[]): GeminiReply {
  return {
    jobTitle: "Frontend Developer",
    company: "Acme Corp",
    summary: "You match the core skills.",
    skills,
  };
}

describe("isQuoteInText", () => {
  it("finds a quote copied exactly", () => {
    expect(isQuoteInText("Skills: JavaScript, React", CV)).toBe(true);
  });

  it("ignores case, punctuation, bullets and line breaks", () => {
    // In the CV this phrase is split across two lines, after a "•".
    expect(isQuoteInText("built a booking dashboard in react", CV)).toBe(true);
  });

  it("matches whole words only", () => {
    // "Java" appears only inside "JavaScript", so it is NOT proven.
    expect(isQuoteInText("Java", CV)).toBe(false);
  });

  it("rejects a quote that isn't in the CV", () => {
    expect(isQuoteInText("5 years of Python", CV)).toBe(false);
  });

  it("rejects an empty quote", () => {
    expect(isQuoteInText("", CV)).toBe(false);
    expect(isQuoteInText(" • ", CV)).toBe(false); // only punctuation = empty
  });
});

describe("findLineContaining", () => {
  it("returns the first line that names the phrase, trimmed", () => {
    expect(findLineContaining("React", CV)).toBe("Skills: JavaScript, React,   Git");
  });

  it("returns null when no line has the phrase as whole words", () => {
    expect(findLineContaining("Java", CV)).toBeNull();
  });
});

describe("calculateScore", () => {
  // Small helpers to build the two lists.
  const have = (importance: MatchedSkill["importance"]): MatchedSkill => ({
    name: "x",
    importance,
    evidence: "x",
  });
  const gap = (importance: SkillGap["importance"]): SkillGap => ({
    name: "x",
    importance,
    howToClose: "",
    reason: "not-in-cv",
  });

  it("gives 100 when you have every skill", () => {
    expect(calculateScore([have("required"), have("nice-to-have")], [])).toBe(100);
  });

  it("counts required skills twice as much as nice-to-have", () => {
    // Have 1 required (2 points) of 1 required + 1 nice-to-have (3 points).
    expect(calculateScore([have("required")], [gap("nice-to-have")])).toBe(67);
    // Have 1 nice-to-have (1 point) of the same 3 points.
    expect(calculateScore([have("nice-to-have")], [gap("required")])).toBe(33);
  });

  it("matches the example in the code comment", () => {
    const youHave = [have("required"), have("required"), have("nice-to-have")];
    const gaps = [gap("required"), gap("nice-to-have")];
    expect(calculateScore(youHave, gaps)).toBe(63); // 5 ÷ 8 = 62.5
  });

  it("gives 0 when there are no skills, instead of dividing by zero", () => {
    expect(calculateScore([], [])).toBe(0);
  });
});

describe("processReply", () => {
  it("splits skills into ones you have and gaps", () => {
    const result = processReply(
      reply([
        skill({ name: "React", inCv: true, evidence: "Skills: JavaScript, React" }),
        skill({ name: "Testing", inCv: false, howToClose: "Add tests to a project." }),
      ]),
      CV,
      NO_REDACTIONS,
    );

    expect(result.result.skillsYouHave.map((s) => s.name)).toEqual(["React"]);
    expect(result.result.gaps).toEqual([
      {
        name: "Testing",
        importance: "required",
        howToClose: "Add tests to a project.",
        reason: "not-in-cv",
      },
    ]);
    expect(result.score).toBe(50); // 2 of 4 points
  });

  it("turns a claim with made-up evidence into a gap", () => {
    // Gemini says "yes", but its quote is not in the CV.
    const result = processReply(
      reply([skill({ name: "Docker", inCv: true, evidence: "Deployed apps with Docker" })]),
      CV,
      NO_REDACTIONS,
    );

    expect(result.result.skillsYouHave).toEqual([]);
    expect(result.result.gaps[0].reason).toBe("evidence-not-found");
    expect(result.score).toBe(0);
  });

  it("still accepts a claim with a sloppy quote when the skill's name is in the CV", () => {
    // Seen in real testing: React is plainly in the CV, but Gemini's quote
    // wasn't word for word. The CV line naming React becomes the evidence.
    const result = processReply(
      reply([skill({ name: "React", inCv: true, evidence: "Builds React applications daily" })]),
      CV,
      NO_REDACTIONS,
    );

    expect(result.result.skillsYouHave).toEqual([
      { name: "React", importance: "required", evidence: "Skills: JavaScript, React,   Git" },
    ]);
  });

  it("doesn't let a skill's name match inside a longer word", () => {
    // "Java" only appears inside "JavaScript", so the claim isn't trusted.
    const result = processReply(
      reply([skill({ name: "Java", inCv: true, evidence: "5 years of Java" })]),
      CV,
      NO_REDACTIONS,
    );

    expect(result.result.gaps[0]).toMatchObject({ name: "Java", reason: "evidence-not-found" });
  });

  it("skips duplicate skills, ignoring case", () => {
    const result = processReply(
      reply([skill({ name: "React" }), skill({ name: "react" })]),
      CV,
      NO_REDACTIONS,
    );

    expect(result.result.gaps).toHaveLength(1);
  });

  it("stores an empty company as null and fills in a missing title", () => {
    const result = processReply(
      { ...reply([skill({})]), jobTitle: "  ", company: "" },
      CV,
      NO_REDACTIONS,
    );

    expect(result.jobTitle).toBe("Untitled job");
    expect(result.company).toBeNull();
  });

  it("keeps the redaction counts in the result", () => {
    const counts = { emails: 1, phones: 1, links: 0, names: 1 };

    const result = processReply(reply([skill({})]), CV, counts);

    expect(result.result.redacted).toEqual(counts);
  });

  it("throws no-skills when Gemini found no skills", () => {
    // A function wrapper `() => ...`, so expect() can call it and catch the error.
    expect(() => processReply(reply([]), CV, NO_REDACTIONS)).toThrow(
      expect.objectContaining({ code: "no-skills" }),
    );
  });
});
