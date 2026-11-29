// Tests for the public demo data: every candidate × job pair has a saved
// result, and each saved result is consistent with our own rules. Catches a
// missing pair (a broken demo page) or a hand-edited score.
import { describe, expect, it } from "vitest";
import { calculateScore } from "@/lib/match/process";
import { sampleCvs, sampleCvToText } from "./sample-cvs";
import { sampleJobs } from "./sample-jobs";
import { findSampleMatch, sampleMatches } from "./sample-matches";

describe("sample demo data", () => {
  it("uses unique ids, so every demo address is different", () => {
    // A Set drops duplicates: same size = no duplicates.
    const cvIds = sampleCvs.map((cv) => cv.id);
    const jobIds = sampleJobs.map((job) => job.id);
    expect(new Set(cvIds).size).toBe(cvIds.length);
    expect(new Set(jobIds).size).toBe(jobIds.length);
  });

  it("has a saved result for every candidate × job pair, and nothing else", () => {
    for (const cv of sampleCvs) {
      for (const job of sampleJobs) {
        // The second argument names the pair in the error if it's missing.
        expect(findSampleMatch(cv.id, job.id), `${cv.id}/${job.id}`).toBeDefined();
      }
    }
    expect(Object.keys(sampleMatches)).toHaveLength(sampleCvs.length * sampleJobs.length);
  });

  it("saves scores that match the score formula", () => {
    // Object.entries gives [key, value] pairs.
    for (const [key, match] of Object.entries(sampleMatches)) {
      expect(match.score, key).toBe(calculateScore(match.result.skillsYouHave, match.result.gaps));
    }
  });

  it("backs every proven skill with a quote", () => {
    for (const [key, match] of Object.entries(sampleMatches)) {
      for (const skill of match.result.skillsYouHave) {
        expect(skill.evidence.trim(), `${key}: ${skill.name}`).not.toBe("");
      }
    }
  });

  it("puts made-up contact details in the CV text, so the demo shows them being hidden", () => {
    const text = sampleCvToText(sampleCvs[0]);

    expect(text).toContain(sampleCvs[0].email);
    expect(text).toContain(sampleCvs[0].phone);
    expect(text.split("\n")[0]).toBe(sampleCvs[0].name); // the name comes first, like a real CV
  });
});
