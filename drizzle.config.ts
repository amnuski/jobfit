// Settings for drizzle-kit, the tool behind `npm run db:generate` (writes a
// migration .sql file from schema changes) and `npm run db:migrate` (runs the
// migrations the database hasn't run yet).
import { defineConfig } from "drizzle-kit";

// drizzle-kit is a separate program from Next.js, so it doesn't load
// .env.local by itself. This Node built-in loads it into process.env.
process.loadEnvFile(".env.local");

const databaseUrl = process.env.DATABASE_URL;
// Narrowing: after this, TypeScript knows databaseUrl is a string.
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local.");
}

// defineConfig does nothing at runtime; it only gives types and autocomplete.
// `export default` = the file's one main export, which drizzle-kit looks for.
export default defineConfig({
  dialect: "postgresql",
   // Which schema file(s) to read: a list, because our own tables (schema.ts)
  // live apart from the generated auth tables (auth-schema.ts).
  schema: ["./src/lib/db/auth-schema.ts", "./src/lib/db/schema.ts"],
  // Where migration .sql files go. Commit this folder (including meta/):
  // drizzle-kit needs the snapshots to work out what changed next time.
  out: "./drizzle",
  dbCredentials: { url: databaseUrl },
});
