// Health check: `npm run check:db` proves the app can reach the database.
// Runs outside Next.js with `node --env-file=.env.local` (see package.json),
// which loads the secrets into process.env first.
// A .mts file is always a modern ES module, so Node 24 runs it directly as
// TypeScript, and top-level `await` (outside any function) is allowed.
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres"; // Drizzle's adapter for the pg driver

const databaseUrl = process.env.DATABASE_URL;
// Narrowing: after this, TypeScript knows databaseUrl is a string.
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local.");
}

const db = drizzle(databaseUrl);

// sql`...` is a tagged template: Drizzle processes the string safely, which
// is what prevents SQL injection once user input goes into queries.
// `select version()` is a harmless query asking Postgres for its version.
const result = await db.execute(sql`select version()`);
console.log("Connected to:", result.rows[0].version);

// Close the connection, or the script would hang for a few seconds before exiting.
await db.$client.end();
