import { ImageResponse } from "next/og";
import { portfolio } from "@/data/portfolio";

export const runtime = "edge";
export const alt = `${portfolio.name} | ${portfolio.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#020617", color: "#f1f5f9" }}>
        <div style={{ fontSize: 30, color: "#34d399" }}>Portfolio</div>
        <div style={{ fontSize: 96, fontWeight: 800, marginTop: 16 }}>{portfolio.name}</div>
        <div style={{ fontSize: 44, color: "#94a3b8", marginTop: 12 }}>{portfolio.role}</div>
        <div style={{ fontSize: 28, color: "#64748b", marginTop: 40 }}>Manual testing · Bug reporting · SQL · Gujarat, India</div>
      </div>
    ),
    size,
  );
}
