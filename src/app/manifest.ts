import type { MetadataRoute } from "next";
import { portfolio } from "@/data/portfolio";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${portfolio.name} | ${portfolio.role}`,
    short_name: portfolio.name,
    description: portfolio.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#020617",
    icons: [{ src: "/icon", sizes: "32x32", type: "image/png" }],
  };
}
