import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

let pool: Pool | undefined;

export function database() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("Postgres is not configured");
    pool = new Pool({ connectionString, max: 4, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 });
    pool.on("error", () => console.error("Idle database connection closed unexpectedly"));
    attachDatabasePool(pool);
  }
  return pool;
}

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}
