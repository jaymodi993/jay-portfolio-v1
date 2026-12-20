import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { resetSiteData, SITE_DATA_CACHE_TAG } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await resetSiteData();
    revalidateTag(SITE_DATA_CACHE_TAG, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/opengraph-image");
    revalidatePath("/icon");
    revalidatePath("/manifest.webmanifest");
    revalidatePath("/robots.txt");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true, data: result.data, mode: result.mode });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to reset content.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
