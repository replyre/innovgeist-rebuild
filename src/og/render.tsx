import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_MARK_PATH } from "@/components/brand/mark-path";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const C = { bg: "#FDFCFA", line: "#E6E4DF", text: "#1B1812", text3: "#6C6963", accent: "#0E7699", accentText: "#0F617D" };

const font = (file: string) => fs.readFile(path.join(process.cwd(), "src/og/fonts", file));

export async function renderOg({ title, kicker, footer = "innovgeist.com" }: { title: string; kicker?: string; footer?: string }) {
  const [display, medium, mono] = await Promise.all([font("MonaSans-Display.woff"), font("MonaSans-Medium.woff"), font("MartianMono-Medium.woff")]);
  const size = title.length > 70 ? 60 : title.length > 45 ? 70 : 82;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.bg, padding: "72px 80px", fontFamily: "Mona Sans" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {kicker ? (
            <div style={{ display: "flex", alignItems: "center", fontFamily: "Martian Mono", fontSize: 22, letterSpacing: 2, textTransform: "uppercase", color: C.accentText }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: C.accent, marginRight: 16 }} />
              {kicker}
            </div>
          ) : null}
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 36, fontFamily: "Mona Sans Display", fontSize: size, lineHeight: 1.04, letterSpacing: -2, color: C.text, maxWidth: 1000 }}>
            {title.split(/\s+/).map((w, i) => (
              <span key={i} style={{ marginRight: "0.24em" }}>
                {w}
              </span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: `2px solid ${C.line}`, paddingTop: 32 }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <svg width="50" height="40" viewBox="0 0 225 180">
              <path fill={C.text} d={LOGO_MARK_PATH} />
            </svg>
            <div style={{ display: "flex", marginLeft: 18, fontSize: 34, color: C.text, fontFamily: "Mona Sans Display" }}>Innovgeist</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: C.text3 }}>{footer}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Mona Sans Display", data: display, weight: 600, style: "normal" },
        { name: "Mona Sans", data: medium, weight: 500, style: "normal" },
        { name: "Martian Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}
