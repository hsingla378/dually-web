import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// iOS and iPadOS home-screen icon: the full-bleed app icon (iOS rounds the corners itself).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const svg = (await readFile(join(process.cwd(), "app/icon.svg"), "utf8")).replace('rx="22.5"', 'rx="0"');
const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

export default function AppleIcon() {
  return new ImageResponse(<img src={src} width={180} height={180} alt="" />, size);
}
