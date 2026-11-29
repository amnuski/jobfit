// Removes contact details from CV text before it is sent to Gemini.
// Gemini's free tier may use what we send to improve Google's products, and
// matching skills doesn't need your email, phone, links or name, so they are
// replaced with labels like "[email removed]" ("data minimization").
// The CV stored in our database keeps its full text; only the copy sent to
// Gemini is redacted.
//
// The rules are careful on purpose: deleting "Node.js" because it looks like
// a web address, or "2019 - 2023" because it looks like a phone number, would
// break the skill matching. Each rule's comment says what it keeps.

// How many of each kind were removed. Shown to the user, so they can see
// what was hidden.
export type RedactionCounts = {
  emails: number;
  phones: number;
  links: number;
  names: number;
};

export type RedactedText = {
  text: string;
  counts: RedactionCounts;
};

// --- The patterns (regular expressions) ---
// The `g` flag = "global": find every match, not just the first one.
// The `i` flag = ignore upper/lower case.

// name@example.com: letters/digits/._%+- , then @, then a domain with a dot.
const EMAIL = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi;

// Links that start with http:// or https:// or www. , up to the next space.
// \S = any character that isn't whitespace.
const LINK_WITH_PREFIX = /\b(?:https?:\/\/|www\.)\S+/gi;

// Links without a prefix, like github.com/sam or linkedin.com/in/sam.
// They must have a common lowercase ending (com, dev, io, ...) followed by
// "/". This keeps "Node.js/Express" (js is not in the list) and
// "ASP.NET/C#" (NET is uppercase), and also skips skills like "Next.js".
// No `i` flag here, so the ending must be lowercase.
const LINK_WITHOUT_PREFIX =
  /\b[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:com|net|org|io|dev|me|app|co|ai|in|lk|uk|tech|site)\/\S*/g;

// Phone number candidates: an optional + or (, a digit, then digits mixed
// with spaces, tabs, dots, dashes or brackets, ending with a digit.
// [ \t] instead of \s, so a number never runs onto the next line.
// The candidates are checked again by looksLikePhone() below.
const PHONE_CANDIDATE = /[+(]?\d[\d \t().-]{7,}\d/g;

// A year like 1998 or 2024.
const YEAR = /^(?:19|20)\d{2}$/;

// Decides whether a candidate really is a phone number.
function looksLikePhone(candidate: string): boolean {
  // Count only the digits: "+94 77 123 4567" has 11.
  const digitCount = candidate.replace(/\D/g, "").length; // \D = not a digit
  // Real phone numbers have 9 to 15 digits (15 is the international maximum).
  if (digitCount < 9 || digitCount > 15) {
    return false;
  }
  // Keep runs of years such as "2019-2021 2021-2023": if every group of
  // digits is a year, it's dates, not a phone number.
  const digitGroups = candidate.match(/\d+/g) ?? [];
  return !digitGroups.every((group) => YEAR.test(group));
}

// Turns text into a pattern that matches it literally. Without this, a dot
// in a name like "J. Smith" would mean "any character" in the pattern.
function escapeForRegExp(text: string): string {
  // $& in the replacement = the character that matched, so each special
  // character gets a backslash in front of it.
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// The main function. `options` has a default value ({}), so callers can
// leave it out: redactContactDetails(text) works too.
export function redactContactDetails(
  text: string,
  options: { fullName?: string } = {},
): RedactedText {
  const counts: RedactionCounts = { emails: 0, phones: 0, links: 0, names: 0 };

  // The order matters: emails first, because an email contains a domain
  // ("example.com") that the link rules could otherwise half-remove.
  // replace() with a function: it's called for every match, and whatever it
  // returns replaces that match. We use it to count as we go.
  let result = text.replace(EMAIL, () => {
    counts.emails++;
    return "[email removed]";
  });

  result = result.replace(LINK_WITH_PREFIX, () => {
    counts.links++;
    return "[link removed]";
  });
  result = result.replace(LINK_WITHOUT_PREFIX, () => {
    counts.links++;
    return "[link removed]";
  });

  result = result.replace(PHONE_CANDIDATE, (candidate) => {
    if (!looksLikePhone(candidate)) {
      return candidate; // returning the match unchanged = keep it
    }
    counts.phones++;
    return "[phone removed]";
  });

  // Only the FULL name is removed (e.g. "Sam Example"). Removing a first name
  // on its own could delete a skill: someone called Ruby would lose "Ruby".
  // trim() + split(/\s+/) turns "  Sam   Example " into ["Sam", "Example"].
  const nameParts = options.fullName?.trim().split(/\s+/) ?? [];
  if (nameParts.length > 0 && nameParts[0] !== "") {
    // \s+ between the parts: the PDF may have put extra spaces or a line
    // break between first and last name.
    // (?<!...) and (?!...) check the characters just before and after the
    // name: no letter (\p{L}) or digit (\p{N}) may touch it, so "Sam
    // Examples" is not matched. Unlike \b, this works for letters such as é
    // in "Renée", thanks to the `u` (Unicode) flag.
    const name = nameParts.map(escapeForRegExp).join("\\s+");
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${name}(?![\\p{L}\\p{N}])`, "giu");
    result = result.replace(pattern, () => {
      counts.names++;
      return "[name removed]";
    });
  }

  return { text: result, counts };
}
