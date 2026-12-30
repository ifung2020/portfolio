import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt =
  "Steven Lai — Operations Automation, Unity VR & WebAR Engineer in Hong Kong";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          color: "#141414",
          padding: "60px 68px",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 22px",
              borderRadius: 999,
              border: "2.5px solid #141414",
              boxShadow: "0 4px 0 #141414",
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "-0.03em",
            }}
          >
            SL · Steven Lai
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: "#6b6b66",
            }}
          >
            Hong Kong · HSUHK MSIM 2026
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span style={{ color: "#141414" }}>Hey, I’m Steven —</span>
            <span style={{ color: "#8c8c87" }}>
              I pretty much build everything.
            </span>
          </div>
          <div
            style={{
              fontSize: 25,
              lineHeight: 1.4,
              color: "#6b6b66",
              maxWidth: 920,
            }}
          >
            Full-stack software development, WebAR & VR experiences, and
            workflow automation.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#5B84FF",
            color: "#ffffff",
            padding: "18px 28px",
            borderRadius: 999,
            fontSize: 20,
            fontWeight: 600,
          }}
        >
          <span>Run With Us 2026 WebAR · Decathlon HK · Varlive VR</span>
          <span>steven-lai-vr.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
