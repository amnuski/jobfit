// Tests for the safety limits: the CVs-per-user limit and the shared daily
// Gemini cap. Each "blocked" test has a positive control showing that normal
// use still works. Uses a fresh in-memory PGlite database (test-db.ts).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sql } from "drizzle-orm";

// Same replacements as isolation.test.ts: test database, fake session, fake
// Gemini pipeline.
vi.mock("@/lib/db", async () => {
  const { createTestDb } = await import("./test-db");
  return { db: await createTestDb() };
});
vi.mock("@/lib/session", () => ({ getUser: vi.fn(), requireUser: vi.fn() }));
vi.mock("@/lib/match/analyze", () => ({ analyzeMatch: vi.fn() }));
// A shared cap of 2 instead of 100, so the test only needs to save 2 matches.
// importOriginal = the real module; we keep everything and change one value.
vi.mock("@/lib/match/limits", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/match/limits")>()),
  MAX_MATCHES_PER_DAY_TOTAL: 2,
}));

import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import { cv, match } from "@/lib/db/schema";
import { getUser } from "@/lib/session";
import { analyzeMatch } from "@/lib/match/analyze";
import { MAX_CVS_PER_USER } from "@/lib/cv/limits";
import { POST as postCv } from "@/app/api/cv/route";
import { POST as postMatch } from "@/app/api/match/route";

const ALICE = { id: "alice", name: "Alice Owner", email: "alice@example.com" };
const BOB = { id: "bob", name: "Bob Other", email: "bob@example.com" };

beforeEach(async () => {
  await db.execute(sql`truncate table "user" cascade`);
  await db.insert(user).values([ALICE, BOB]);
  vi.mocked(getUser).mockReset();
  vi.mocked(analyzeMatch).mockReset();
});

// Saves `n` CVs for a user and returns their ids.
async function addCvs(userId: string, n: number): Promise<string[]> {
  // Array.from({ length: n }, fn) builds a list of n items.
  const rows = await db
    .insert(cv)
    .values(Array.from({ length: n }, (_, i) => ({ userId, fileName: `cv-${i}.pdf`, content: "CV text", pageCount: 1 })))
    .returning({ id: cv.id });
  return rows.map((row) => row.id);
}

// Saves `n` matches for a user (against the given CV).
async function addMatches(userId: string, cvId: string, n: number) {
  await db.insert(match).values(
    Array.from({ length: n }, () => ({
      userId,
      cvId,
      jobTitle: "A job",
      company: null,
      jobDescription: "A job ad",
      score: 50,
      result: { summary: "", skillsYouHave: [], gaps: [], redacted: { emails: 0, phones: 0, links: 0, names: 0 } },
      model: "test-model",
    })),
  );
}

// An upload request with a tiny file that is NOT a real PDF.
function uploadRequest() {
  const form = new FormData();
  form.append("file", new File(["not really a pdf"], "cv.pdf", { type: "application/pdf" }));
  return new Request("http://localhost/api/cv", { method: "POST", body: form });
}

function matchRequest(cvId: string) {
  return new Request("http://localhost/api/match", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cvId, jobDescription: "React developer. ".repeat(10) }),
  });
}

describe("CVs-per-user limit", () => {
  it(`refuses a new CV when you already have ${MAX_CVS_PER_USER}`, async () => {
    await addCvs(ALICE.id, MAX_CVS_PER_USER);
    vi.mocked(getUser).mockResolvedValue(ALICE);

    const response = await postCv(uploadRequest());

    expect(response.status).toBe(409);
    expect((await response.json()).error).toContain(`up to ${MAX_CVS_PER_USER} CVs`);
  });

  it("lets you upload while you're under the limit (positive control)", async () => {
    await addCvs(ALICE.id, MAX_CVS_PER_USER - 1);
    vi.mocked(getUser).mockResolvedValue(ALICE);

    const response = await postCv(uploadRequest());

    // Not blocked by the limit: it reaches the PDF check, which rejects our
    // fake file with a 400 "not a PDF".
    expect(response.status).toBe(400);
    expect((await response.json()).code).toBe("not-pdf");
  });
});

describe("shared daily Gemini cap", () => {
  it("refuses a match for everyone once the shared cap is reached", async () => {
    // Alice used up the shared cap (2 in this test); Bob has used nothing.
    const [aliceCv] = await addCvs(ALICE.id, 1);
    await addMatches(ALICE.id, aliceCv, 2);
    const [bobCv] = await addCvs(BOB.id, 1);
    vi.mocked(getUser).mockResolvedValue(BOB);

    const response = await postMatch(matchRequest(bobCv));

    expect(response.status).toBe(429);
    expect((await response.json()).error).toContain("for everyone");
    expect(analyzeMatch).not.toHaveBeenCalled(); // Gemini was never asked
  });

  it("runs a match while under the shared cap (positive control)", async () => {
    const [aliceCv] = await addCvs(ALICE.id, 1);
    await addMatches(ALICE.id, aliceCv, 1);
    const [bobCv] = await addCvs(BOB.id, 1);
    vi.mocked(getUser).mockResolvedValue(BOB);
    // The fake pipeline returns a finished result instead of calling Gemini.
    vi.mocked(analyzeMatch).mockResolvedValue({
      jobTitle: "React Developer",
      company: null,
      score: 100,
      result: { summary: "", skillsYouHave: [], gaps: [], redacted: { emails: 0, phones: 0, links: 0, names: 0 } },
      model: "test-model",
    });

    const response = await postMatch(matchRequest(bobCv));

    expect(response.status).toBe(201);
    expect(analyzeMatch).toHaveBeenCalledOnce();
  });
});
