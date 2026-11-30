// Our own tables (the auth tables live in auth-schema.ts, which is generated
// by `npm run auth:generate` and must never be edited by hand).
import { index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth-schema"; // tables in different files connect via imports
import type { MatchResult } from "@/lib/match/types";

// One row per uploaded CV. There is deliberately no column for the PDF file:
// we store only the extracted text ("data minimization"). Data we never store
// can never leak.
export const cv = pgTable(
  "cv", // the table's name in the database
  {
    // Left side = name in TypeScript (camelCase); text in quotes = column name
    // in the database (snake_case).

    // UUID: a standard random 128-bit ID, stored compactly by Postgres.
    // defaultRandom() = Postgres generates it (gen_random_uuid()) on insert.
    id: uuid("id").primaryKey().defaultRandom(),

    // Who owns this CV. A foreign key must have the same type as the column it
    // points to, and Better Auth's user.id is text, so this is text too.
    // onDelete: "cascade" = deleting a user automatically deletes their CVs.
    // `() => user.id` is an arrow function so Drizzle reads user.id later,
    // which avoids problems when tables reference each other.
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),

    fileName: text("file_name").notNull(), // shown in the CV list
    content: text("content").notNull(), // the extracted text, our only copy
    pageCount: integer("page_count").notNull(),

    // withTimezone stores the exact moment, so the time is correct whatever
    // time zone your computer or Vercel's servers use.
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  // An index makes "give me this user's CVs" fast, like the index of a book.
  // Postgres does not create indexes for foreign keys automatically.
  (table) => [index("cv_user_id_idx").on(table.userId)],
);

// One row per comparison of a CV with a job description.
export const match = pgTable(
  "match",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Owner, like cv.userId: deleting the user deletes their matches.
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),

    // Which CV was compared. cv.id is a uuid, so this is a uuid too.
    // Cascade: deleting a CV deletes its matches, because results quote
    // lines from the CV and must not outlive it.
    cvId: uuid("cv_id")
      .notNull()
      .references(() => cv.id, { onDelete: "cascade" }),

    jobTitle: text("job_title").notNull(), // e.g. "Frontend Developer", read from the ad
    company: text("company"), // no .notNull(): may be empty (NULL) if the ad doesn't say
    jobDescription: text("job_description").notNull(), // the pasted ad, as typed

    // 0-100, calculated by OUR code from the skills (Step 6), not by Gemini.
    // Its own column (not inside `result`) so lists can show and sort it cheaply.
    score: integer("score").notNull(),

    // jsonb = JSON stored in Postgres's compact binary format. .$type<...>()
    // tells TypeScript what's inside, so reading result.gaps is type-checked.
    // (It's only a promise to TypeScript: Postgres itself doesn't check the
    // shape, so we must only ever save a real MatchResult here.)
    result: jsonb("result").$type<MatchResult>().notNull(),

    // Which Gemini model produced this, e.g. "gemini-3.6-flash". Useful when
    // comparing accuracy after switching models.
    model: text("model").notNull(),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    // A two-column index: makes "this user's matches, newest first" fast,
    // which powers both "Recent matches" and the daily limit (Step 7).
    index("match_user_id_created_at_idx").on(table.userId, table.createdAt),
    // Makes "delete this CV's matches" fast when a CV is deleted.
    index("match_cv_id_idx").on(table.cvId),
  ],
);

// One row per match RUN (one Gemini request), kept even after the match
// itself is deleted. The daily limits count these rows, not matches: if they
// counted matches, deleting a match (or its CV) would give the run back, and
// anyone could delete and re-run forever. It stores only WHO and WHEN: no CV
// text, no job ad, so keeping it doesn't keep any of the deleted content.
export const matchUsage = pgTable(
  "match_usage",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // No .notNull(), and "set null" instead of "cascade": when a user deletes
    // their account the row loses its owner (nothing personal is left), but
    // it still counts toward the shared daily cap for everyone.
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    // "This user's runs in the last 24 hours" (the per-user limit).
    index("match_usage_user_id_created_at_idx").on(table.userId, table.createdAt),
    // "Everyone's runs in the last 24 hours" (the shared cap).
    index("match_usage_created_at_idx").on(table.createdAt),
  ],
);
