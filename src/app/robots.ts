import type { MetadataRoute } from "next";
import { getSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { profile } = await getSiteData();
  let host = profile.siteUrl;
  try {
    host = new URL(profile.siteUrl).host;
  } catch {
    host = profile.siteUrl;
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${profile.siteUrl}/sitemap.xml`,
    host,
  };
}
