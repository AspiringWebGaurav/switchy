import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "Switchy — Real-Time Mode Control for Your Apps";
export const size = {
  width: 1200,
  height: 630,
};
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
          padding: "72px 84px",
          background:
            "radial-gradient(circle at 82% 20%, rgba(184, 208, 232, 0.28), transparent 46%), linear-gradient(145deg, #0b0d12 0%, #111622 55%, #0c1018 100%)",
          color: "#f5f7fb",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #dbeafe 0%, #b8d0e8 55%, #6b9bc7 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0c0f16",
              fontSize: "26px",
              fontWeight: 800,
            }}
          >
            S
          </div>
          <div style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            Switchy
          </div>
          <div
            style={{
              marginLeft: "auto",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(184, 208, 232, 0.35)",
              background: "rgba(184, 208, 232, 0.1)",
              color: "#b8d0e8",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            switchyy.eu.cc
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "900px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.035em",
            }}
          >
            Real-time mode control for your apps.
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "rgba(245, 247, 251, 0.72)",
            }}
          >
            Switch between Live, Maintenance, Offline, and Incident modes instantly — zero redeployments.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            fontSize: "19px",
            color: "#b8d0e8",
          }}
        >
          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            Sub-100ms edge decisions
          </div>
          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            Drop-in switchy.js
          </div>
          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            Free Hobby-safe
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
