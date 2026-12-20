import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "jay_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// Basic in-memory login attempt tracking per IP
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (attempts.size > 200) {
    attempts.forEach((entry, key) => {
      if (entry.resetAt < now) attempts.delete(key);
    });
  }
  const rec = attempts.get(ip);
  if (!rec || rec.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (rec.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.resetAt - now) / 1000) };
  }
  rec.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimit(ip: string) {
  attempts.delete(ip);
}

function getAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || "").trim();
}

function getSigningSecret(): string {
  const explicit = (process.env.ADMIN_SESSION_SECRET || "").trim();
  if (explicit) return explicit;
  return createHash("sha256").update(`jay-portfolio-admin:${getAdminPassword()}`).digest("hex");
}

function sha256(val: string): Buffer {
  return createHash("sha256").update(val, "utf8").digest();
}

export function isAdminPasswordConfigured(): boolean {
  return getAdminPassword().length > 0;
}

export function verifyPassword(input: string): boolean {
  const expected = getAdminPassword();
  if (!expected || !input) return false;
  return timingSafeEqual(sha256(input), sha256(expected));
}

function signPayload(payloadB64: string): string {
  return createHmac("sha256", getSigningSecret()).update(payloadB64).digest("base64url");
}

export function createSessionToken(): string {
  const payload = JSON.stringify({ role: "admin", exp: Date.now() + SESSION_TTL_MS });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token?: string | null): boolean {
  if (!token || !isAdminPasswordConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;
  const expected = signPayload(payloadB64);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };
    return payload.role === "admin" && typeof payload.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
