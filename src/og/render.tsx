import fs from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { LOGO_MARK_PATH } from "@/components/brand/mark-path";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";
export const OG_VERSION = "3";

const C = {
  bg: "#FDFCFA",
  surface: "#FFFFFF",
  surface2: "#F5F3EF",
  line: "#E6E4DF",
  text: "#1B1812",
  text2: "#4A4741",
  text3: "#6C6963",
  accent: "#0E7699",
  accentText: "#0F617D",
  accentSoft: "#E3F1F6",
  bubbleOut: "#DDF0F6",
  ok: "#2E7D4F",
};

const fontFile = (f: string) => fs.readFileSync(path.join(process.cwd(), "src/og/fonts", f));
const FONTS = [
  { name: "Display", data: fontFile("MonaSans-Display.woff"), weight: 600 as const, style: "normal" as const },
  { name: "Sans", data: fontFile("MonaSans-Medium.woff"), weight: 500 as const, style: "normal" as const },
  { name: "Mono", data: fontFile("MartianMono-Medium.woff"), weight: 500 as const, style: "normal" as const },
];

export function imageData(publicPath: string): string | undefined {
  const full = path.join(process.cwd(), "public", publicPath);
  if (!fs.existsSync(full)) return undefined;
  const ext = path.extname(full).slice(1).toLowerCase();
  const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png" : undefined;
  return mime ? `data:${mime};base64,${fs.readFileSync(full).toString("base64")}` : undefined;
}

export type OgVisual =
  | { kind: "thread"; message: string; reply: string; log: { time: string; text: string }[] }
  | { kind: "process"; before: string; trigger: string; action: string }
  | { kind: "metric"; label: string; value: string; source: string }
  | { kind: "diagram"; nodes: string[] }
  | { kind: "ui"; src: string }
  | { kind: "list"; title: string; items: string[] }
  | { kind: "tool"; label: string; value: string; qr?: string }
  | { kind: "stat"; value: string; label: string; chart?: { label: string; value: number }[] }
  | { kind: "photo"; src?: string; initials: string }
  | { kind: "count"; count: number; noun: string; items: string[] };

export type OgCard = { kicker: string; headline: string; sub?: string; visual?: OgVisual; badge?: string };

const flex = (s: Record<string, unknown> = {}) => ({ display: "flex", ...s });
const mono = (size: number, color = C.text2) => ({ fontFamily: "Mono", fontSize: size, color });

function Words({ text, style }: { text: string; style: Record<string, unknown> }) {
  return (
    <div style={flex({ flexWrap: "wrap", ...style })}>
      {text.split(/\s+/).map((w, i) => (
        <span key={i} style={{ marginRight: "0.24em" }}>
          {w}
        </span>
      ))}
    </div>
  );
}

const PANEL_W = 488;
const PANEL_H = 404;

function Panel({ children, pad = 32 }: { children: ReactNode; pad?: number }) {
  return (
    <div style={flex({ position: "relative", width: PANEL_W, height: PANEL_H })}>
      <div
        style={{
          position: "absolute",
          left: -28,
          top: -28,
          width: PANEL_W + 56,
          height: PANEL_H + 56,
          backgroundImage: "radial-gradient(rgba(27,24,18,0.10) 1.6px, transparent 1.6px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div
        style={flex({
          position: "absolute",
          left: 0,
          top: 0,
          width: PANEL_W,
          height: PANEL_H,
          flexDirection: "column",
          background: C.surface,
          borderRadius: 24,
          border: `1px solid ${C.line}`,
          boxShadow: "0 1px 2px rgba(60,40,10,0.06), 0 24px 48px -20px rgba(60,40,10,0.22)",
          padding: pad,
          overflow: "hidden",
        })}
      >
        {children}
      </div>
    </div>
  );
}

const Label = ({ children, color = C.text3 }: { children: ReactNode; color?: string }) => (
  <div style={flex({ ...mono(24, color), textTransform: "uppercase", letterSpacing: 1.5 })}>{children}</div>
);

function Bubble({ text, out }: { text: string; out?: boolean }) {
  return (
    <div style={flex({ justifyContent: out ? "flex-end" : "flex-start", width: "100%" })}>
      <div
        style={flex({
          maxWidth: 370,
          padding: "14px 18px",
          borderRadius: 20,
          borderBottomLeftRadius: out ? 20 : 6,
          borderBottomRightRadius: out ? 6 : 20,
          background: out ? C.bubbleOut : C.surface2,
        })}
      >
        <Words text={text} style={{ fontFamily: "Sans", fontSize: 28, lineHeight: 1.25, color: C.text }} />
      </div>
    </div>
  );
}

function Visual({ v }: { v: OgVisual }) {
  switch (v.kind) {
    case "thread":
      return (
        <Panel pad={28}>
          <div style={flex({ flexDirection: "column", gap: 14 })}>
            <Bubble text={v.message} />
            <Bubble text={v.reply} out />
          </div>
          <div style={flex({ flexDirection: "column", marginTop: "auto", borderTop: `1px solid ${C.line}`, paddingTop: 16, gap: 10 })}>
            <Label>Meanwhile</Label>
            {v.log.slice(0, 2).map((l, i) => (
              <div key={i} style={flex({ alignItems: "center", fontFamily: "Sans", fontSize: 28, color: C.text2 })}>
                <span style={{ ...mono(24, C.accentText), marginRight: 14 }}>{l.time}</span>
                {l.text}
              </div>
            ))}
          </div>
        </Panel>
      );
    case "process":
      return (
        <Panel>
          <Label>Today</Label>
          <Words text={v.before} style={{ marginTop: 10, fontFamily: "Sans", fontSize: 32, lineHeight: 1.2, color: C.text3 }} />
          <div style={flex({ flexDirection: "column", marginTop: "auto", borderRadius: 16, background: C.accentSoft, padding: 22 })}>
            <Label color={C.accentText}>Automated</Label>
            <Words text={v.trigger} style={{ marginTop: 12, ...mono(26, C.text), lineHeight: 1.35 }} />
            <Words text={`→ ${v.action}`} style={{ marginTop: 6, ...mono(26, C.accentText), lineHeight: 1.35 }} />
          </div>
        </Panel>
      );
    case "metric":
      return (
        <Panel>
          <div style={flex({ alignItems: "center" })}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={C.ok} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 10 }}>
              <path d="M5 12.5 10 17 19 7" />
            </svg>
            <Label color={C.ok}>Delivered result</Label>
          </div>
          <div style={flex({ marginTop: 18, fontFamily: "Sans", fontSize: 30, color: C.text2 })}>{v.label}</div>
          <div style={flex({ marginTop: 6, ...mono(v.value.length > 9 ? 72 : v.value.length > 6 ? 96 : 120, C.text), letterSpacing: -3, lineHeight: 1.05 })}>{v.value}</div>
          <Words text={v.source} style={{ marginTop: "auto", fontFamily: "Sans", fontSize: 26, color: C.text3, lineHeight: 1.25 }} />
        </Panel>
      );
    case "diagram":
      return (
        <Panel>
          <div style={flex({ flexDirection: "column", justifyContent: "center", height: "100%" })}>
            {v.nodes.map((n, i) => {
              const last = i === v.nodes.length - 1;
              return (
                <div key={i} style={flex({ flexDirection: "column", alignItems: "flex-start" })}>
                  <div style={flex({ padding: "14px 20px", borderRadius: 14, border: `2px solid ${last ? C.accent : C.line}`, background: last ? C.accentSoft : C.surface, ...mono(26, last ? C.accentText : C.text) })}>{n}</div>
                  {last ? null : <div style={{ width: 2, height: 22, marginLeft: 30, background: C.line }} />}
                </div>
              );
            })}
          </div>
        </Panel>
      );
    case "ui":
      return (
        <Panel pad={0}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.src} alt="" width={PANEL_W} height={PANEL_H} style={{ objectFit: "cover", objectPosition: "top left" }} />
        </Panel>
      );
    case "list":
      return (
        <Panel>
          <Label>{v.title}</Label>
          <div style={flex({ flexDirection: "column", marginTop: 14 })}>
            {v.items.slice(0, 4).map((it, i) => (
              <div key={i} style={flex({ padding: "13px 0", borderTop: i ? `1px solid ${C.line}` : "none" })}>
                <Words text={it} style={{ fontFamily: "Sans", fontSize: 30, color: C.text }} />
              </div>
            ))}
          </div>
        </Panel>
      );
    case "tool":
      return (
        <Panel>
          <Label>{v.label}</Label>
          <div style={flex({ marginTop: 12, padding: "14px 18px", borderRadius: 12, background: C.surface2, ...mono(24, C.accentText) })}>{v.value}</div>
          {v.qr ? (
            <div style={flex({ marginTop: "auto", alignItems: "flex-end", justifyContent: "space-between" })}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v.qr} alt="" width={210} height={210} />
              <div style={flex({ marginBottom: 6 })}>
                <Label>Scan to chat</Label>
              </div>
            </div>
          ) : null}
        </Panel>
      );
    case "stat": {
      const max = Math.max(1, ...(v.chart?.map((c) => c.value) ?? []));
      return (
        <Panel>
          <div style={flex({ ...mono(v.value.length > 5 ? 96 : 120, C.text), letterSpacing: -3, lineHeight: 1 })}>{v.value}</div>
          <Words text={v.label} style={{ marginTop: 10, fontFamily: "Sans", fontSize: 30, color: C.text2, lineHeight: 1.2 }} />
          {v.chart ? (
            <div style={flex({ marginTop: "auto", alignItems: "flex-end", gap: 14, height: 130 })}>
              {v.chart.map((c, i) => (
                <div key={i} style={flex({ flexDirection: "column", alignItems: "center", flex: 1 })}>
                  <div style={{ width: "100%", height: Math.max(6, (c.value / max) * 96), borderRadius: 6, background: i === 0 ? C.accent : C.line }} />
                  <div style={flex({ marginTop: 8, ...mono(20, C.text3) })}>{c.label}</div>
                </div>
              ))}
            </div>
          ) : null}
        </Panel>
      );
    }
    case "photo":
      return (
        <div style={flex({ width: PANEL_W, height: PANEL_H, alignItems: "center" })}>
          {v.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.src} alt="" width={360} height={360} style={{ borderRadius: 24, objectFit: "cover", marginLeft: 20 }} />
          ) : (
            <div style={flex({ width: 300, height: 300, marginLeft: 40, borderRadius: 150, background: C.accentSoft, alignItems: "center", justifyContent: "center", fontFamily: "Display", fontSize: 120, color: C.accentText })}>{v.initials}</div>
          )}
        </div>
      );
    case "count":
      return (
        <Panel>
          <div style={flex({ alignItems: "flex-end" })}>
            <span style={{ ...mono(120, C.text), letterSpacing: -3, lineHeight: 1 }}>{String(v.count)}</span>
            <span style={{ marginLeft: 16, marginBottom: 12, fontFamily: "Sans", fontSize: 30, color: C.text2 }}>{v.noun}</span>
          </div>
          <div style={flex({ flexDirection: "column", marginTop: "auto" })}>
            {v.items.slice(0, 4).map((it, i) => (
              <div key={i} style={flex({ padding: "10px 0", borderTop: `1px solid ${C.line}` })}>
                <Words text={it} style={{ fontFamily: "Sans", fontSize: 28, color: C.text }} />
              </div>
            ))}
          </div>
        </Panel>
      );
  }
}

const headlineSize = (h: string) => (h.length > 44 || h.split(/\s+/).length > 6 ? 56 : h.length > 26 ? 64 : 72);

export function renderOg(card: OgCard) {
  const wide = !card.visual;
  return new ImageResponse(
    (
      <div style={flex({ width: "100%", height: "100%", flexDirection: "column", background: C.bg, padding: "64px 72px", fontFamily: "Sans" })}>
        <div style={flex({ justifyContent: "space-between", height: PANEL_H })}>
          <div style={flex({ flexDirection: "column", width: wide ? 1000 : 530 })}>
            <div style={flex({ alignItems: "center", ...mono(24, C.accentText), textTransform: "uppercase", letterSpacing: 2 })}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: C.accent, marginRight: 16 }} />
              {card.kicker}
            </div>
            <Words text={card.headline} style={{ marginTop: 28, fontFamily: "Display", fontSize: wide ? 84 : headlineSize(card.headline), lineHeight: 1.05, letterSpacing: -1.5, color: C.text }} />
            {card.sub ? <Words text={card.sub} style={{ marginTop: 22, fontFamily: "Sans", fontSize: 30, lineHeight: 1.25, color: C.text2 }} /> : null}
            {card.badge ? (
              <div style={flex({ marginTop: 22 })}>
                <div style={flex({ padding: "6px 16px", borderRadius: 999, border: `2px solid ${C.accent}`, ...mono(24, C.accentText), textTransform: "uppercase" })}>{card.badge}</div>
              </div>
            ) : null}
          </div>
          {card.visual ? <Visual v={card.visual} /> : null}
        </div>
        <div style={flex({ alignItems: "center", justifyContent: "space-between", marginTop: "auto", borderTop: `2px solid ${C.line}`, paddingTop: 24 })}>
          <div style={flex({ alignItems: "center" })}>
            <svg width="45" height="36" viewBox="0 0 225 180">
              <path fill={C.text} d={LOGO_MARK_PATH} />
            </svg>
            <div style={flex({ marginLeft: 16, fontSize: 32, color: C.text, fontFamily: "Display" })}>Innovgeist</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: FONTS },
  );
}
