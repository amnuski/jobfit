// Our own tables (the auth tables live in auth-schema.ts, which is generated
// by `npm run auth:generate` and must never be edited by hand).
import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth-schema"; // tables in different files connect via imports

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
