// Every database query for CVs lives here. Each function takes the userId and
// filters by it, so no page or route can forget the "only your own CVs" rule:
// the rule is written once, in this file.
import "server-only"; // database code must never reach the browser
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cv } from "@/lib/db/schema";

// The fields the CV list shows. `content` (the full CV text) is left out on
// purpose: the list doesn't need it, and it would make every page load heavier.
export type CvSummary = {
  id: string;
  fileName: string;
  pageCount: number;
  createdAt: Date;
};

// The current user's CVs, newest first.
export async function listCvs(userId: string): Promise<CvSummary[]> {
  return db
    // Passing an object to select() picks only these columns (SELECT id, ...)
    // instead of every column (SELECT *).
    .select({
      id: cv.id,
      fileName: cv.fileName,
      pageCount: cv.pageCount,
      createdAt: cv.createdAt,
    })
    .from(cv)
    .where(eq(cv.userId, userId)) // eq = "equals": WHERE user_id = $1
    .orderBy(desc(cv.createdAt)); // desc = descending: newest first
}

// How many CVs this user has (for the MAX_CVS_PER_USER limit). count() makes
// Postgres count the rows and send one number back.
export async function countCvs(userId: string): Promise<number> {
  const [row] = await db.select({ value: count() }).from(cv).where(eq(cv.userId, userId));
  return row.value;
}

// What createCv needs. The id and createdAt are filled in by Postgres.
type NewCv = {
  userId: string;
  fileName: string;
  content: string;
  pageCount: number;
};

// Saves one CV and returns its summary.
export async function createCv(newCv: NewCv): Promise<CvSummary> {
  // .returning(...) asks Postgres to send back the saved row, so we get the
  // id and createdAt it generated without a second query.
  // The result is always an array (an insert can add many rows); we added
  // one, so we destructure the first item: const [row] = [...].
  const [row] = await db.insert(cv).values(newCv).returning({
    id: cv.id,
    fileName: cv.fileName,
    pageCount: cv.pageCount,
    createdAt: cv.createdAt,
  });
  return row;
}

// One CV's full text, for matching. Returns null if there is no such CV for
// this user, so nobody can match against someone else's CV.
export async function getCvContent(userId: string, cvId: string): Promise<string | null> {
  const [row] = await db
    .select({ content: cv.content })
    .from(cv)
    .where(and(eq(cv.id, cvId), eq(cv.userId, userId)))
    .limit(1); // we only need one row; stop searching after it
  // `row?.content` is undefined when nothing was found; `?? null` turns
  // that into null, matching the declared return type.
  return row?.content ?? null;
}

// Deletes one CV, but only if it belongs to this user. Returns true if a row
// was deleted, false if there was no such CV *for this user*.
export async function deleteCv(userId: string, cvId: string): Promise<boolean> {
  const deleted = await db
    .delete(cv)
    // and(...) = both conditions must be true: WHERE id = $1 AND user_id = $2.
    // If someone sends another user's CV id, the user_id part doesn't match,
    // so nothing is deleted.
    .where(and(eq(cv.id, cvId), eq(cv.userId, userId)))
    .returning({ id: cv.id }); // the deleted rows: an empty array if none
  return deleted.length > 0;
}
