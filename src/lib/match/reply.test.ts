// Tests for parseReply (checking Gemini's raw reply) and the JSON Schema we
// send to Gemini.
import { describe, expect, it } from "vitest";
import { geminiReplyJsonSchema, MAX_SKILLS, parseReply } from "./reply";
import { MatchError } from "./errors";

const VALID_REPLY = {
  jobTitle: "Frontend Developer",
  company: "Acme Corp",
  summary: "You match the core skills.",
  skills: [
    {
      name: "React",
      importance: "required",
      inCv: true,
      evidence: "Built a dashboard in React",
      howToClose: "",
    },
  ],
};

describe("parseReply", () => {
  it("accepts a reply in the right shape", () => {
    // JSON.stringify turns the object into the text Gemini would send.
    const reply = parseReply(JSON.stringify(VALID_REPLY));

    expect(reply).toEqual(VALID_REPLY);
  });

  // Each case: a title and a raw reply that must be rejected.
  it.each([
    ["an empty reply", undefined],
    ["text that isn't JSON", "Sure! Here is your analysis: ..."],
    ["a missing field", JSON.stringify({ ...VALID_REPLY, summary: undefined })],
    [
      "an importance that isn't allowed",
      JSON.stringify({ ...VALID_REPLY, skills: [{ ...VALID_REPLY.skills[0], importance: "maybe" }] }),
    ],
    [
      "too many skills",
      JSON.stringify({ ...VALID_REPLY, skills: Array(MAX_SKILLS + 1).fill(VALID_REPLY.skills[0]) }),
    ],
  ])("rejects %s", (_title, rawReply) => {
    // Calling it inside a function lets expect() catch what it throws.
    expect(() => parseReply(rawReply)).toThrow(MatchError);
    expect(() => parseReply(rawReply)).toThrow(expect.objectContaining({ code: "bad-reply" }));
  });
});

describe("geminiReplyJsonSchema", () => {
  it("leaves out $schema, which Gemini doesn't support", () => {
    expect(geminiReplyJsonSchema).not.toHaveProperty("$schema");
  });

  it("tells Gemini the skill limit", () => {
    // toMatchObject checks that these fields exist with these values, and
    // ignores any other fields.
    expect(geminiReplyJsonSchema).toMatchObject({
      properties: { skills: { maxItems: MAX_SKILLS } },
    });
  });
});
