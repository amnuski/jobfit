// The app's single database connection. Import it with:
//   import { db } from "@/lib/db";
// (Importing a folder loads its index.ts, so the import stays short.)
// One shared connection pool for the whole app: opening a new connection per
// query would be slow and would quickly hit Neon's connection limit.
import { drizzle } from "drizzle-orm/node-postgres";

// The connection string comes from .env.local (it contains the password, so it
// is never committed). Its type here is `string | undefined`.
const databaseUrl = process.env.DATABASE_URL;

// Type narrowing: after this `if`, TypeScript knows databaseUrl is a `string`.
// Preferred over `process.env.DATABASE_URL!`, which removes the red error but
// gives no protection and a confusing crash if the variable is missing.
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local.");
}

export const db = drizzle(databaseUrl);
