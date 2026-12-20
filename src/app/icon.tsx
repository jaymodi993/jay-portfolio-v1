import { ImageResponse } from "next/og";
import { fetchSiteDataEdge } from "@/lib/supabase-edge";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon() {
  const data = await fetchSiteDataEdge();
  const letter = (data.profile.name.trim()[0] || "J").toUpperCase();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#020617",
          color: "#34d399",
          fontSize: 22,
          fontWeight: 800,
          borderRadius: 8,
        }}
      >
        {letter}
      </div>
    ),
    size,
  );
}
