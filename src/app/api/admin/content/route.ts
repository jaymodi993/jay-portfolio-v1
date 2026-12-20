import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getEnvStatus, getSiteData, saveSiteData } from "@/lib/store";
import type { SiteData } from "@/lib/types";

export const dynamic = "force-dynamic";

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/opengraph-image");
  revalidatePath("/icon");
  revalidatePath("/manifest.webmanifest");
  revalidatePath("/robots.txt");
  revalidatePath("/sitemap.xml");
}

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const [data, env] = await Promise.all([getSiteData(), Promise.resolve(getEnvStatus())]);
  return NextResponse.json({ ok: true, data, env });
}

export async function PUT(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { data?: Partial<SiteData> } | Partial<SiteData>;
    const payload =
      body && typeof body === "object" && "data" in body && body.data
        ? (body.data as Partial<SiteData>)
        : (body as Partial<SiteData>);
    const result = await saveSiteData(payload);
    revalidateAll();
    return NextResponse.json({ ok: true, data: result.data, mode: result.mode });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save site content.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
