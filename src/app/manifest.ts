import type { MetadataRoute } from "next";
import { getSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { profile } = await getSiteData();
  return {
    name: `${profile.name} | ${profile.role}`,
    short_name: profile.name,
    description: profile.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#020617",
    icons: [{ src: "/icon", sizes: "32x32", type: "image/png" }],
  };
}
