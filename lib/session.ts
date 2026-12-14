import { jwtVerify } from "jose";

// Edge/proxy-safe helpers (no next/headers here).
export const SESSION_COOKIE = "ss_admin";
export type Role = "admin" | "editor";
export type Session = { uid: number; email: string; name: string; role: Role };

export function secretKey() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET must be set (at least 16 characters)");
  return new TextEncoder().encode(s);
}

export async function verifySessionToken(token?: string | null): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return { uid: Number(payload.uid), email: String(payload.email), name: String(payload.name), role: payload.role === "editor" ? "editor" : "admin" };
  } catch {
    return null;
  }
}
