import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local.");
}

const db = drizzle(databaseUrl);

const result = await db.execute(sql`select version()`);
console.log("Connected to:", result.rows[0].version);

await db.$client.end();