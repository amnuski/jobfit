// Tests for redactContactDetails. Run with `npm run test`.
// Two kinds of test, both equally important:
//   1. contact details ARE removed (privacy), and
//   2. skills and dates are NOT removed (or the matching would break).
// All the details below are made up.
import { describe, expect, it } from "vitest";
import { redactContactDetails } from "./redact";

describe("redactContactDetails", () => {
  it("removes email addresses", () => {
    const { text, counts } = redactContactDetails("Email: sam.example+cv@mail.example.com");

    expect(text).toBe("Email: [email removed]");
    expect(counts.emails).toBe(1);
  });

  // it.each runs the same test once per item in the list. %s in the title is
  // replaced by the item, so each run gets its own name in the results.
  it.each([
    "+94 77 123 4567",
    "077-123-4567",
    "0771234567",
    "(555) 123-4567",
    "+1 555.123.4567",
  ])("removes the phone number %s", (phone) => {
    const { text, counts } = redactContactDetails(`Phone: ${phone}`);

    expect(text).toBe("Phone: [phone removed]");
    expect(counts.phones).toBe(1);
  });

  it("keeps years and date ranges", () => {
    // "2020-2021 2021" has 12 digits, as many as a phone number, so only the
    // "every group is a year" rule keeps it.
    const input = "Developer, 2019 - 2023. Intern 2020-2021 2021-Present. Jan 2020 – Present";

    const { text, counts } = redactContactDetails(input);

    expect(text).toBe(input); // nothing changed at all
    expect(counts.phones).toBe(0);
  });

  it("removes links with and without https:// or www.", () => {
    const input = [
      "https://samexample.dev/projects",
      "www.samexample.dev",
      "linkedin.com/in/sam-example",
      "github.com/samexample",
    ].join("\n"); // one link per line, like in a CV header

    const { text, counts } = redactContactDetails(input);

    expect(text).toBe(
      ["[link removed]", "[link removed]", "[link removed]", "[link removed]"].join("\n"),
    );
    expect(counts.links).toBe(4);
  });

  it("keeps technology names that look like web addresses", () => {
    const input = "Skills: Node.js/Express, Next.js, Vue.js, ASP.NET/C#, Socket.io, Chart.js";

    const { text, counts } = redactContactDetails(input);

    expect(text).toBe(input);
    expect(counts.links).toBe(0);
  });

  it("removes the full name, ignoring case and extra spaces", () => {
    const input = "SAM   EXAMPLE\nJunior Web Developer. References from Sam Example's manager.";

    const { text, counts } = redactContactDetails(input, { fullName: "Sam Example" });

    expect(text).toBe(
      "[name removed]\nJunior Web Developer. References from [name removed]'s manager.",
    );
    expect(counts.names).toBe(2);
  });

  it("keeps a first name on its own, which could also be a skill", () => {
    // Someone called Ruby must not lose the Ruby language from their CV.
    const { text } = redactContactDetails("Ruby Example. Skills: Ruby, Rails", {
      fullName: "Ruby Example",
    });

    expect(text).toBe("[name removed]. Skills: Ruby, Rails");
  });

  it("matches names with accented letters", () => {
    const { text } = redactContactDetails("Renée Dupont, Developer", { fullName: "Renée Dupont" });

    expect(text).toBe("[name removed], Developer");
  });

  it("removes everything from a realistic CV header and counts it", () => {
    const header = [
      "Sam Example",
      "Junior Web Developer",
      "sam@example.com | +94 77 123 4567 | github.com/samexample",
      "Skills: JavaScript, React, Node.js, Git",
    ].join("\n");

    const { text, counts } = redactContactDetails(header, { fullName: "Sam Example" });

    expect(text).toBe(
      [
        "[name removed]",
        "Junior Web Developer",
        "[email removed] | [phone removed] | [link removed]",
        "Skills: JavaScript, React, Node.js, Git",
      ].join("\n"),
    );
    // toEqual compares objects field by field (toBe would check whether they
    // are the very same object in memory, which they never are).
    expect(counts).toEqual({ emails: 1, phones: 1, links: 1, names: 1 });
  });
});
