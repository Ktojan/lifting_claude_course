import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Env vars are pulled by `neon deploy` into .env.local
config({ path: ".env.local" });
config();

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    // Direct (non-pooled) connection for schema changes
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!,
  },
});
