// The server-side login system. SERVER ONLY: it uses BETTER_AUTH_SECRET and
// the database. Never import this file from a "use client" file; browser code
// uses auth-client.ts instead.
// (No `import "server-only"` here: the Better Auth CLI loads this file in plain
// Node, where that package throws an error.)
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db";
// Namespace import: collects every export of the file (user, session, account,
// verification, relations) into one `schema` object.
import * as schema from "@/lib/db/auth-schema";

export const auth = betterAuth({
  // The adapter translates Better Auth's requests ("save this user") into
  // Drizzle queries. provider only allows "pg" | "mysql" | "sqlite".
  // `{ provider: "pg", schema }` is shorthand for `schema: schema`.
  database: drizzleAdapter(db, { provider: "pg", schema }),

  emailAndPassword: {
    enabled: true,
    // Secure by default: sign-ups are OFF unless ALLOW_SIGNUPS is exactly
    // "true", so a missing variable (e.g. forgotten on Vercel) keeps them
    // closed. Env variables are always strings, hence the comparison to "true".
    // This check runs on the server, so it can't be bypassed by skipping a page.
    disableSignUp: process.env.ALLOW_SIGNUPS !== "true",
  },

  user: {
    // Turns on POST /api/auth/delete-user ("Delete my account" on /settings).
    // It deletes the user row; the database's cascade rules (schema.ts) then
    // delete their sessions, CVs and matches too. For safety it only works
    // with a "fresh" session (signed in within the last 24 hours, Better
    // Auth's default freshAge), so a cookie stolen days ago can't do it.
    deleteUser: { enabled: true },
  },
});
