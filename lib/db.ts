import { Pool, types, type QueryResultRow } from "pg";

// Return DATE columns as plain "YYYY-MM-DD" strings (avoids timezone shifts).
types.setTypeParser(1082, (v: string) => v);

// Works with Neon (use the pooled connection string with ?sslmode=require) and any Postgres.
const globalForDb = globalThis as unknown as { pgPool?: Pool };

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  return new Pool({ connectionString, max: 5, idleTimeoutMillis: 30_000 });
}

export function getPool() {
  if (!globalForDb.pgPool) globalForDb.pgPool = createPool();
  return globalForDb.pgPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  const res = await getPool().query<T>(text, params);
  return res.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}
