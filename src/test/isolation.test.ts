// Isolation tests: one user can never read, change or delete another user's
// CVs or matches. Two made-up users, Alice and Bob, each own a CV, and Alice
// owns a match. Every test checks that Bob can't reach Alice's data, plus a
// "positive control" showing Alice CAN, so a test can't pass just because
// nothing works at all.
// The database is a fresh in-memory PGlite (see test-db.ts), never Neon.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { eq, sql } from "drizzle-orm";

// --- Replacing modules for these tests ---
// vi.mock("path", factory) makes every import of that path, in this file AND
// in the code it tests, get what the factory returns instead. Vitest moves
// these calls above the imports below, so the replacements are in place
// before any of our code loads.

// 1. The database: a PGlite test database instead of the Neon connection.
//    The factory can't use variables from this file (it runs first), so it
//    imports what it needs itself.
vi.mock("@/lib/db", async () => {
  const { createTestDb } = await import("./test-db");
  return { db: await createTestDb() };
});

// 2. The session: each test decides who is "logged in". vi.fn() creates a
//    fake function whose return value we set per test, and which records
//    every call made to it.
vi.mock("@/lib/session", () => ({ getUser: vi.fn(), requireUser: vi.fn() }));

// 3. Gemini: must never be called by these tests. A fake lets us check that.
vi.mock("@/lib/match/analyze", () => ({ analyzeMatch: vi.fn() }));

import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import { cv, match, matchUsage } from "@/lib/db/schema";
import { deleteCv, getCvContent, listCvs } from "@/lib/cv/queries";
import { countMatchesToday, deleteMatch, getMatch, listRecentMatches } from "@/lib/match/queries";
import { getUser } from "@/lib/session";
import { analyzeMatch } from "@/lib/match/analyze";
import { DELETE as deleteCvRoute } from "@/app/api/cv/[id]/route";
import { DELETE as deleteMatchRoute } from "@/app/api/match/[id]/route";
import { POST as postMatchRoute } from "@/app/api/match/route";

const ALICE = { id: "alice", name: "Alice Owner", email: "alice@example.com" };
const BOB = { id: "bob", name: "Bob Other", email: "bob@example.com" };

// Filled in by beforeEach, because Postgres generates the ids.
let aliceCvId: string;
let bobCvId: string;
let aliceMatchId: string;

// Runs before EVERY test, so each test starts from the same data and no test
// depends on what an earlier test did.
beforeEach(async () => {
  // Empty every table. CASCADE also empties the tables that point at user
  // (session, account, cv, match): the same cascade rules the app relies on.
  await db.execute(sql`truncate table "user" cascade`);

  await db.insert(user).values([ALICE, BOB]);

  const [aliceCv] = await db
    .insert(cv)
    .values({ userId: ALICE.id, fileName: "alice.pdf", content: "Alice's CV text", pageCount: 1 })
    .returning({ id: cv.id });
  const [bobCv] = await db
    .insert(cv)
    .values({ userId: BOB.id, fileName: "bob.pdf", content: "Bob's CV text", pageCount: 1 })
    .returning({ id: cv.id });
  const [aliceMatch] = await db
    .insert(match)
    .values({
      userId: ALICE.id,
      cvId: aliceCv.id,
      jobTitle: "Frontend Developer",
      company: null,
      jobDescription: "A job ad",
      score: 50,
      result: {
        summary: "You match half the skills.",
        skillsYouHave: [],
        gaps: [],
        redacted: { emails: 0, phones: 0, links: 0, names: 0 },
      },
      model: "test-model",
    })
    .returning({ id: match.id });
  // The run that produced Alice's match (createMatch saves both; here we
  // insert directly, so we add it ourselves).
  await db.insert(matchUsage).values({ userId: ALICE.id });

  aliceCvId = aliceCv.id;
  bobCvId = bobCv.id;
  aliceMatchId = aliceMatch.id;

  // Forget what the fakes did or returned in the previous test.
  vi.mocked(getUser).mockReset();
  vi.mocked(analyzeMatch).mockReset();
});

// Small helper: does this CV still exist in the database?
async function cvExists(cvId: string): Promise<boolean> {
  const rows = await db.select({ id: cv.id }).from(cv).where(eq(cv.id, cvId));
  return rows.length > 0;
}

describe("data layer: each user only reaches their own data", () => {
  it("lists only your own CVs", async () => {
    const bobsList = await listCvs(BOB.id);

    // .map(...) keeps just the file names, so the check reads clearly.
    expect(bobsList.map((c) => c.fileName)).toEqual(["bob.pdf"]);
  });

  it("won't give another user's CV text", async () => {
    expect(await getCvContent(BOB.id, aliceCvId)).toBeNull();
    // Positive control: the owner gets it.
    expect(await getCvContent(ALICE.id, aliceCvId)).toBe("Alice's CV text");
  });

  it("won't delete another user's CV", async () => {
    const deleted = await deleteCv(BOB.id, aliceCvId);

    expect(deleted).toBe(false);
    expect(await cvExists(aliceCvId)).toBe(true); // still there
  });

  it("won't delete another user's match", async () => {
    expect(await deleteMatch(BOB.id, aliceMatchId)).toBe(false);
    expect(await getMatch(ALICE.id, aliceMatchId)).not.toBeNull(); // still there
  });

  it("won't show another user's match", async () => {
    expect(await getMatch(BOB.id, aliceMatchId)).toBeNull();
    expect(await getMatch(ALICE.id, aliceMatchId)).not.toBeNull();
  });

  it("lists and counts only your own matches", async () => {
    expect(await listRecentMatches(BOB.id)).toEqual([]);
    expect(await countMatchesToday(BOB.id)).toBe(0); // Alice's match doesn't use Bob's limit
    expect(await countMatchesToday(ALICE.id)).toBe(1);
  });
});

describe("cascade deletes: nothing is left behind", () => {
  it("deleting a CV deletes its matches", async () => {
    await deleteCv(ALICE.id, aliceCvId);

    expect(await getMatch(ALICE.id, aliceMatchId)).toBeNull();
  });

  it("deleting a user deletes their CVs and matches, and only theirs", async () => {
    await db.delete(user).where(eq(user.id, ALICE.id));

    expect(await cvExists(aliceCvId)).toBe(false);
    const matchRows = await db.select().from(match).where(eq(match.id, aliceMatchId));
    expect(matchRows).toEqual([]);
    // Bob's data is untouched.
    expect(await cvExists(bobCvId)).toBe(true);
    // Alice's run is kept WITHOUT an owner ("set null"), so it still counts
    // toward the shared daily cap but no longer points to her.
    const usageRows = await db.select({ userId: matchUsage.userId }).from(matchUsage);
    expect(usageRows).toEqual([{ userId: null }]);
  });
});

describe("API routes use the logged-in user, never ids from the request", () => {
  // A Request like the browser would send. The URL's host doesn't matter here.
  function deleteRequest(cvId: string) {
    return new Request(`http://localhost/api/cv/${cvId}`, { method: "DELETE" });
  }
  // The second argument Next passes to a route: params is a Promise, so we
  // wrap the id in an already-finished one with Promise.resolve.
  const paramsFor = (id: string) => ({ params: Promise.resolve({ id }) });

  it("DELETE /api/cv/[id] gives 404 for another user's CV and keeps it", async () => {
    // mockResolvedValue = the fake getUser returns a Promise of this user.
    vi.mocked(getUser).mockResolvedValue(BOB);

    const response = await deleteCvRoute(deleteRequest(aliceCvId), paramsFor(aliceCvId));

    expect(response.status).toBe(404);
    expect(await cvExists(aliceCvId)).toBe(true);
  });

  it("DELETE /api/cv/[id] works for the owner (positive control)", async () => {
    vi.mocked(getUser).mockResolvedValue(ALICE);

    const response = await deleteCvRoute(deleteRequest(aliceCvId), paramsFor(aliceCvId));

    expect(response.status).toBe(204);
    expect(await cvExists(aliceCvId)).toBe(false);
  });

  it("DELETE /api/cv/[id] gives 401 when nobody is logged in", async () => {
    vi.mocked(getUser).mockResolvedValue(null);

    const response = await deleteCvRoute(deleteRequest(aliceCvId), paramsFor(aliceCvId));

    expect(response.status).toBe(401);
    expect(await cvExists(aliceCvId)).toBe(true);
  });

  it("DELETE /api/match/[id] gives 404 for another user's match and keeps it", async () => {
    vi.mocked(getUser).mockResolvedValue(BOB);
    const request = new Request(`http://localhost/api/match/${aliceMatchId}`, { method: "DELETE" });

    const response = await deleteMatchRoute(request, paramsFor(aliceMatchId));

    expect(response.status).toBe(404);
    expect(await getMatch(ALICE.id, aliceMatchId)).not.toBeNull();
  });

  it("DELETE /api/match/[id] works for the owner, and the run still counts", async () => {
    vi.mocked(getUser).mockResolvedValue(ALICE);
    const request = new Request(`http://localhost/api/match/${aliceMatchId}`, { method: "DELETE" });

    const response = await deleteMatchRoute(request, paramsFor(aliceMatchId));

    expect(response.status).toBe(204);
    expect(await getMatch(ALICE.id, aliceMatchId)).toBeNull(); // gone
    // Deleting doesn't give the run back: still 1 used today.
    expect(await countMatchesToday(ALICE.id)).toBe(1);
  });

  it("POST /api/match won't match against another user's CV, or call Gemini", async () => {
    vi.mocked(getUser).mockResolvedValue(BOB);
    const request = new Request("http://localhost/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // A valid body in every way, except that the CV is Alice's.
      body: JSON.stringify({ cvId: aliceCvId, jobDescription: "React developer. ".repeat(10) }),
    });

    const response = await postMatchRoute(request);

    expect(response.status).toBe(404);
    // Alice's CV text never got anywhere near Gemini.
    expect(analyzeMatch).not.toHaveBeenCalled();
  });
});
