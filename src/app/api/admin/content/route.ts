import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getEnvStatus, getSiteDataFresh, saveSiteData, SITE_DATA_CACHE_TAG } from "@/lib/store";
import type { SiteData } from "@/lib/types";

export const dynamic = "force-dynamic";

function revalidateAll() {
  revalidateTag(SITE_DATA_CACHE_TAG, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/opengraph-image");
  revalidatePath("/icon");
  revalidatePath("/manifest.webmanifest");
  revalidatePath("/robots.txt");
  revalidatePath("/sitemap.xml");
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const [data, env] = await Promise.all([getSiteDataFresh(), Promise.resolve(getEnvStatus())]);
  return NextResponse.json({ ok: true, data, env });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { data?: unknown } | Record<string, unknown>;
    const candidate =
      body && typeof body === "object" && !Array.isArray(body) && "data" in body
        ? body.data
        : body;
    if (
      !candidate ||
      typeof candidate !== "object" ||
      Array.isArray(candidate) ||
      !("profile" in candidate) ||
      typeof (candidate as Record<string, unknown>).profile !== "object" ||
      (candidate as Record<string, unknown>).profile === null
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid site content payload. Expected an object with a profile field." },
        { status: 400 },
      );
    }
    const result = await saveSiteData(candidate as Partial<SiteData>);
    revalidateAll();
    return NextResponse.json({ ok: true, data: result.data, mode: result.mode });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save site content.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
