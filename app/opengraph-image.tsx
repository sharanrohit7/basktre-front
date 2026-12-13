import { ImageResponse } from "next/og";
export const runtime = "edge";
export const alt = "Basktre — intelligent LLM router and unified AI API gateway";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#ffffff", color: "#1c1e24" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 34, fontWeight: 700 }}>
        <div style={{ width: 52, height: 52, borderRadius: 12, background: "#1c1e24" }} />
        basktre
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2, maxWidth: 1000 }}>The model gateway for agents that call tools.</div>
        <div style={{ fontSize: 30, color: "#4b4f58", marginTop: 28 }}>One API key for GPT, Claude, Gemini, Llama and DeepSeek.</div>
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {["#10a37f", "#c2410c", "#2563eb", "#0891b2", "#be185d", "#5b3fd6"].map((c) => (
          <div key={c} style={{ width: 72, height: 8, borderRadius: 4, background: c }} />
        ))}
      </div>
    </div>,
    size
  );
}
