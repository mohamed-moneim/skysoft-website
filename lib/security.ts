import "server-only";
import { headers } from "next/headers";
import { query, queryOne } from "./db";

export async function getClientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

let tableReady: Promise<unknown> | null = null;
function ensureTable() {
  // Created by `npm run db:migrate`; also created here so older databases keep working.
  tableReady ??= query(
    `CREATE TABLE IF NOT EXISTS rate_limits (id BIGSERIAL PRIMARY KEY, key TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
     CREATE INDEX IF NOT EXISTS rate_limits_key_idx ON rate_limits (key, created_at);`
  ).catch((e) => { tableReady = null; throw e; });
  return tableReady;
}

/** Number of hits recorded for `key` within the last `minutes`. */
export async function countHits(key: string, minutes: number) {
  await ensureTable();
  const r = await queryOne<{ n: number }>(
    "SELECT count(*)::int AS n FROM rate_limits WHERE key = $1 AND created_at > now() - make_interval(mins => $2)",
    [key, minutes]
  );
  return r?.n ?? 0;
}

export async function recordHit(key: string) {
  await ensureTable();
  await query("INSERT INTO rate_limits (key) VALUES ($1)", [key]);
  if (Math.random() < 0.05) await query("DELETE FROM rate_limits WHERE created_at < now() - interval '2 days'");
}

export async function clearHits(key: string) {
  await ensureTable();
  await query("DELETE FROM rate_limits WHERE key = $1", [key]);
}

/**
 * Cloudflare Turnstile check (free, invisible captcha). Only active when
 * TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY are set.
 */
export async function verifyTurnstile(token: string | null, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const json = (await res.json()) as { success?: boolean };
    return !!json.success;
  } catch (e) {
    console.error("Turnstile verification error", e);
    return false;
  }
}
