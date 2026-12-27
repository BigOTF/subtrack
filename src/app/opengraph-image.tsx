import { ImageResponse } from "next/og";
export const alt = "Subtrack. Your subscriptions, in plain sight.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#0b2424",
        color: "white",
        padding: 68,
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 42,
          fontWeight: 700,
          letterSpacing: -2,
          color: "#98efcf",
        }}
      >
        Subtrack
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 88,
            fontWeight: 700,
            lineHeight: 1.03,
            letterSpacing: -5,
          }}
        >
          <span>Your subscriptions,</span>
          <span style={{ color: "#98efcf" }}>in plain sight.</span>
        </div>
        <div
          style={{
            display: "flex",
            width: 235,
            height: 235,
            borderRadius: 140,
            border: "42px solid #98efcf",
            borderTopColor: "#487671",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 52,
            fontWeight: 700,
          }}
        >
          75%
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 30, color: "#d2efe5" }}>
        Track spending. Plan renewals. Find savings.
      </div>
    </div>,
    size,
  );
}
