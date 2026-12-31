import { ImageResponse } from "next/og";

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
          padding: "64px",
          background: "linear-gradient(135deg, #0F172A 0%, #0369A1 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "24px",
            fontWeight: 700,
            color: "#38BDF8",
          }}
        >
          <span>&lt; Bug to Release /&gt;</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
            }}
          >
            Practical SQA Playbooks, Interactive Labs &amp; 30-Day Mastery
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#CBD5E1",
              lineHeight: 1.4,
            }}
          >
            Manual QA, Chrome DevTools, Postman API, SQLite Lab &amp; AI QA Mentor
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "22px",
            color: "#FEF08A",
            fontWeight: 700,
          }}
        >
          <span>bug-to-release.vercel.app</span>
          <span>Zero-Surprise Software Releases</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

