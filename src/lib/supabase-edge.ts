import { defaultSiteData, mergeSiteData } from "@/lib/default-data";
import type { SiteData } from "@/lib/types";

export const SUPABASE_MEDIA_BUCKET = "portfolio-media";

export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "");
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();
  return {
    url,
    serviceKey,
    anonKey,
    configured: Boolean(url && serviceKey),
  };
}

/** Edge-safe reader for opengraph-image.tsx / icon.tsx (no Node fs/crypto). */
export async function fetchSiteDataEdge(): Promise<SiteData> {
  const { url, serviceKey, anonKey } = getSupabaseConfig();
  const key = serviceKey || anonKey;
  if (!url || !key) return defaultSiteData;
  try {
    const res = await fetch(`${url}/rest/v1/portfolio_content?id=eq.main&select=data&limit=1`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return defaultSiteData;
    const rows = (await res.json()) as Array<{ data?: Partial<SiteData> }>;
    return mergeSiteData(rows?.[0]?.data);
  } catch {
    return defaultSiteData;
  }
}
