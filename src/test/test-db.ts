// A real Postgres database for tests, running inside the test process.
// PGlite is Postgres compiled to WebAssembly: no server, no internet, nothing
// installed. Each call creates a new, empty database in memory, so tests
// never touch the real (Neon) data and always start from a known state.
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite"; // Drizzle's adapter for PGlite
import { migrate } from "drizzle-orm/pglite/migrator";

export async function createTestDb() {
  const client = new PGlite(); // no path = in memory, gone when the test ends
  const db = drizzle(client);

  // Run OUR migration files from the drizzle/ folder, the same SQL that
  // created the tables in Neon. So the tests check the real table rules
  // (foreign keys, cascade deletes), not a copy that could drift.
  // The path is relative to where `npm test` runs: the project root.
  await migrate(db, { migrationsFolder: "drizzle" });

  return db;
}
