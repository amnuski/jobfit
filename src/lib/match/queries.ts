// Every database query for matches. Like cv/queries.ts, each function takes
// the userId and filters by it: you only ever see your own matches.
import "server-only";
import { and, count, desc, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { cv, match, matchUsage } from "@/lib/db/schema";
import type { MatchResult } from "./types";

const ONE_DAY_MS = 24 * 60 * 60 * 1000; // hours × minutes × seconds × milliseconds

// How many matches this user RAN in the last 24 hours (for the daily limit).
// It counts match_usage rows, which stay when a match is deleted, so deleting
// never gives a run back. Two requests sent at the very same moment could both pass the check; for a
// one-person app that's fine, and it keeps the code simple.
export async function countMatchesToday(userId: string): Promise<number> {
  const since = new Date(Date.now() - ONE_DAY_MS);
  // count() = SQL's COUNT(*): Postgres counts the rows and sends one number,
  // instead of sending every row for us to count.
  const [row] = await db
    .select({ value: count() })
    .from(matchUsage)
    .where(and(eq(matchUsage.userId, userId), gte(matchUsage.createdAt, since))); // gte = >=
  return row.value;
}

// How many matches EVERYONE ran in the last 24 hours (for the shared
// MAX_MATCHES_PER_DAY_TOTAL cap). No user filter on purpose: it protects the
// one Gemini quota all users share. It only returns a number, never anyone's
// data.
export async function countAllMatchesToday(): Promise<number> {
  const since = new Date(Date.now() - ONE_DAY_MS);
  const [row] = await db.select({ value: count() }).from(matchUsage).where(gte(matchUsage.createdAt, since));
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

// Saves the match AND records the run for the daily limits. A transaction
// makes the two inserts all-or-nothing: if either fails, Postgres undoes both,
// so there's never a match without its usage row (or the other way round).
// `tx` is the transaction: queries on it run inside it.
export async function createMatch(newMatch: NewMatch): Promise<{ id: string }> {
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(match).values(newMatch).returning({ id: match.id });
    await tx.insert(matchUsage).values({ userId: newMatch.userId });
    return row;
  });
}

// Deletes one of this user's matches. Like deleteCv: true if a row was
// deleted, false if this user has no match with that id (wrong id or someone
// else's match). Its match_usage row stays, so the run still counts today.
export async function deleteMatch(userId: string, matchId: string): Promise<boolean> {
  const deleted = await db
    .delete(match)
    .where(and(eq(match.id, matchId), eq(match.userId, userId)))
    .returning({ id: match.id });
  return deleted.length > 0;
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
