import { defineConfig } from "drizzle-kit";

process.loadEnvFile(".env.local");

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local.");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/auth-schema.ts",
  out: "./drizzle",
  dbCredentials: { url: databaseUrl },
});