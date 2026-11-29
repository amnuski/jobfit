// Every database query for matches. Like cv/queries.ts, each function takes
// the userId and filters by it: you only ever see your own matches.
import "server-only";
import { and, count, desc, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { cv, match } from "@/lib/db/schema";
import type { MatchResult } from "./types";

const ONE_DAY_MS = 24 * 60 * 60 * 1000; // hours × minutes × seconds × milliseconds

// How many matches this user saved in the last 24 hours (for the daily limit).
// Two requests sent at the very same moment could both pass the check; for a
// one-person app that's fine, and it keeps the code simple.
export async function countMatchesToday(userId: string): Promise<number> {
  const since = new Date(Date.now() - ONE_DAY_MS);
  // count() = SQL's COUNT(*): Postgres counts the rows and sends one number,
  // instead of sending every row for us to count.
  const [row] = await db
    .select({ value: count() })
    .from(match)
    .where(and(eq(match.userId, userId), gte(match.createdAt, since))); // gte = >=
  return row.value;
}

// How many matches EVERYONE saved in the last 24 hours (for the shared
// MAX_MATCHES_PER_DAY_TOTAL cap). No user filter on purpose: it protects the
// one Gemini quota all users share. It only returns a number, never anyone's
// data.
export async function countAllMatchesToday(): Promise<number> {
  const since = new Date(Date.now() - ONE_DAY_MS);
  const [row] = await db.select({ value: count() }).from(match).where(gte(match.createdAt, since));
  return row.value;
}

type NewMatch = {
  userId: string;
  cvId: string;
  jobTitle: string;
  company: string | null;
  jobDescription: string;
  score: number;
  result: MatchResult;
  model: string;
};

export async function createMatch(newMatch: NewMatch): Promise<{ id: string }> {
  const [row] = await db.insert(match).values(newMatch).returning({ id: match.id });
  return row;
}

// One match with everything the result page shows, or null if this user has
// no match with that id.
export async function getMatch(userId: string, matchId: string) {
  const [row] = await db
    .select({
      id: match.id,
      jobTitle: match.jobTitle,
      company: match.company,
      jobDescription: match.jobDescription,
      score: match.score,
      result: match.result,
      model: match.model,
      createdAt: match.createdAt,
      cvFileName: cv.fileName, // from the joined cv table
    })
    .from(match)
    // innerJoin = combine each match row with the cv row it points to, so we
    // get the CV's file name in the same query.
    .innerJoin(cv, eq(match.cvId, cv.id))
    .where(and(eq(match.id, matchId), eq(match.userId, userId)))
    .limit(1);
  return row ?? null;
}

// The most recent matches for the dashboard, newest first.
export async function listRecentMatches(userId: string, limit = 5) {
  return db
    .select({
      id: match.id,
      jobTitle: match.jobTitle,
      company: match.company,
      score: match.score,
      createdAt: match.createdAt,
      cvFileName: cv.fileName,
    })
    .from(match)
    .innerJoin(cv, eq(match.cvId, cv.id))
    .where(eq(match.userId, userId))
    .orderBy(desc(match.createdAt))
    .limit(limit);
}

// The type of one item in that list, worked out from the function itself:
// Awaited<...> unwraps the Promise, [number] takes the type of one array item.
export type RecentMatch = Awaited<ReturnType<typeof listRecentMatches>>[number];
