import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/site";

// The social card: the real panel screenshot (dark mode) next to the icon and tagline.
export const alt = "Dually: every sound, independently. A macOS menu bar app for per-app volume, output and EQ.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const panel = `data:image/png;base64,${await readFile(join(process.cwd(), "assets/screens/panel-dark.png"), "base64")}`;
const icon = `data:image/svg+xml;base64,${await readFile(join(process.cwd(), "app/icon.svg"), "base64")}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 90px 0 96px",
          background: "radial-gradient(700px 420px at 85% 55%, rgba(13,107,133,0.35), rgba(10,11,14,0) 70%), #0a0b0e",
          color: "#ededf0",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 600 }}>
          <img src={icon} width={96} height={96} alt="" />
          <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -4, marginTop: 36, lineHeight: 1 }}>{site.name}</div>
          <div style={{ fontSize: 44, marginTop: 22, letterSpacing: -1.5, color: "#8cf2d9" }}>{site.tagline}</div>
          <div style={{ fontSize: 27, marginTop: 26, lineHeight: 1.35, color: "#a3a5ad" }}>
            Per-app volume, output and EQ for your Mac, and calls that don’t turn everything else down.
          </div>
        </div>
        <img
          src={panel}
          width={340}
          height={536}
          alt=""
          style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}
        />
      </div>
    ),
    size,
  );
}
