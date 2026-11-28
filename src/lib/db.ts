import { Pool } from "pg";
import { parseEnv } from "@neon/env";
import config from "../../neon";

// Only the pooled DATABASE_URL is needed at runtime.
const { postgres } = parseEnv(config, ["DATABASE_URL"]);

// Reuse one pool across hot reloads in dev and across requests in prod.
const globalForDb = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForDb.pgPool ??
  new Pool({ connectionString: postgres.databaseUrl, max: 10 });

if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;
