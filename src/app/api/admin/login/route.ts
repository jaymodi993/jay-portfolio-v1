import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  checkRateLimit,
  createSessionToken,
  getAdminCookieOptions,
  isAdminPasswordConfigured,
  resetRateLimit,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "local"
  );
}

export async function POST(req: NextRequest) {
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      { ok: false, error: "ADMIN_PASSWORD is not configured in environment variables." },
      { status: 503 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many login attempts. Try again in ${limit.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  let body: { password?: string } = {};
  try {
    body = (await req.json()) as { password?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  if (!verifyPassword(String(body.password ?? ""))) {
    return NextResponse.json({ ok: false, error: "Incorrect password." }, { status: 401 });
  }

  resetRateLimit(ip);
  const token = createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, getAdminCookieOptions());
  return res;
}
