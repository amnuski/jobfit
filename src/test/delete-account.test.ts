// Tests for "Delete my account" (/settings). Better Auth's delete-user
// endpoint deletes the row in the "user" table; everything else must follow
// from the database's own rules (onDelete in schema.ts and auth-schema.ts).
// So this test deletes a user row the same way and checks what's left, in a
// fresh in-memory PGlite database built from our real migrations (test-db.ts).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { eq, sql } from "drizzle-orm";

// Use the test database instead of the real Neon one. vi.mock is hoisted:
// Vitest runs it before the imports below, so they get the fake.
vi.mock("@/lib/db", async () => {
  const { createTestDb } = await import("./test-db");
  return { db: await createTestDb() };
});

import { db } from "@/lib/db";
import { account, session, user } from "@/lib/db/auth-schema";
import { cv, match, matchUsage } from "@/lib/db/schema";

const ALICE = { id: "alice", name: "Alice Owner", email: "alice@example.com" };
const BOB = { id: "bob", name: "Bob Other", email: "bob@example.com" };

// Gives one user everything an account can own: a sign-in method (account),
// a signed-in browser (session), a CV, a match made from it, and one run
// recorded for the daily limits (match_usage).
async function giveEverything(userId: string) {
  // Template literals keep ids and tokens unique per user (they're unique
  // columns, so Alice and Bob can't share them).
  await db.insert(account).values({
    id: `${userId}-account`,
    accountId: userId,
    providerId: "credential", // Better Auth's name for email + password
    userId,
    updatedAt: new Date(),
  });
  await db.insert(session).values({
    id: `${userId}-session`,
    token: `${userId}-token`,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000), // valid for 1 more hour
    userId,
    updatedAt: new Date(),
  });
  const [savedCv] = await db
    .insert(cv)
    .values({ userId, fileName: `${userId}.pdf`, content: "CV text", pageCount: 1 })
    .returning({ id: cv.id });
  await db.insert(match).values({
    userId,
    cvId: savedCv.id,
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
  });
  await db.insert(matchUsage).values({ userId });
}

// How many rows in each table belong to a user. `count(*)::int` asks
// Postgres for a plain number (count is a bigint, which arrives as a string).
async function countRowsOf(userId: string) {
  const countIn = async (table: typeof cv | typeof match | typeof session | typeof account) => {
    const [row] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(table)
      .where(eq(table.userId, userId));
    return row.n;
  };
  return {
    cvs: await countIn(cv),
    matches: await countIn(match),
    sessions: await countIn(session),
    accounts: await countIn(account),
  };
}

beforeEach(async () => {
  // Start every test from the same state: Alice and Bob, each with everything.
  await db.execute(sql`truncate table "user" cascade`);
  await db.execute(sql`truncate table match_usage`);
  await db.insert(user).values([ALICE, BOB]);
  await giveEverything(ALICE.id);
  await giveEverything(BOB.id);
});

describe("deleting an account", () => {
  it("removes the user's CVs, matches, sessions and sign-in records", async () => {
    await db.delete(user).where(eq(user.id, ALICE.id));

    expect(await countRowsOf(ALICE.id)).toEqual({ cvs: 0, matches: 0, sessions: 0, accounts: 0 });
    // The user row itself is gone too.
    expect(await db.select().from(user).where(eq(user.id, ALICE.id))).toHaveLength(0);
  });

  it("keeps the usage count for the daily cap, but no longer linked to anyone", async () => {
    await db.delete(user).where(eq(user.id, ALICE.id));

    // Both runs still count towards today's shared cap, so deleting an
    // account can't be used to reset the limit...
    const runs = await db.select({ userId: matchUsage.userId }).from(matchUsage);
    expect(runs).toHaveLength(2);
    // ...but Alice's run now points to nobody (onDelete: "set null").
    // arrayContaining: the order of the rows doesn't matter.
    expect(runs).toEqual(expect.arrayContaining([{ userId: null }, { userId: BOB.id }]));
  });

  it("leaves other users' data untouched (control)", async () => {
    await db.delete(user).where(eq(user.id, ALICE.id));

    expect(await countRowsOf(BOB.id)).toEqual({ cvs: 1, matches: 1, sessions: 1, accounts: 1 });
  });
});
