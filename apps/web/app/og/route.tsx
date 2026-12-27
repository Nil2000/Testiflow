import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/opengraph";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ff8a4c",
          color: "#0c1d1a",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 40 }}>{SITE_NAME}</div>
        <div style={{ fontSize: 84, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
          Collect, manage, and showcase customer testimonials.
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
