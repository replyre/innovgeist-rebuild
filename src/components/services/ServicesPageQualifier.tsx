"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Container } from "@/components/ui/Container";
import { colors } from "@/lib/theme";

/* ──────────────────────────────────────────
   Tetromino bullet shapes — each list item
   gets a distinct piece in its own color.
   ────────────────────────────────────────── */
type TetroShape = [number, number][];

const SHAPES: { name: string; cells: TetroShape; cols: number; rows: number }[] = [
  { name: "I", cells: [[0, 0], [0, 1], [0, 2], [0, 3]], cols: 4, rows: 1 },
  { name: "O", cells: [[0, 0], [0, 1], [1, 0], [1, 1]], cols: 2, rows: 2 },
  { name: "T", cells: [[0, 1], [1, 0], [1, 1], [1, 2]], cols: 3, rows: 2 },
  { name: "S", cells: [[0, 1], [0, 2], [1, 0], [1, 1]], cols: 3, rows: 2 },
  { name: "Z", cells: [[0, 0], [0, 1], [1, 1], [1, 2]], cols: 3, rows: 2 },
  { name: "J", cells: [[0, 0], [1, 0], [1, 1], [1, 2]], cols: 3, rows: 2 },
  { name: "L", cells: [[0, 2], [1, 0], [1, 1], [1, 2]], cols: 3, rows: 2 },
];

function TetroBullet({
  shape,
  color,
  size = 8,
  muted = false,
}: {
  shape: (typeof SHAPES)[number];
  color: string;
  size?: number;
  muted?: boolean;
}) {
  const filledSet = new Set(shape.cells.map(([r, c]) => `${r}-${c}`));
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < shape.rows; r++) {
    for (let c = 0; c < shape.cols; c++) {
      const filled = filledSet.has(`${r}-${c}`);
      cells.push(
        <div
          key={`${r}-${c}`}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: filled ? (muted ? "transparent" : color) : "transparent",
            border: filled
              ? `1px solid ${muted ? `${colors.stone[600]}80` : color}`
              : "none",
            boxShadow: filled && !muted ? `inset 0 0 2px rgba(255,255,255,0.3)` : "none",
          }}
        />
      );
    }
  }
  return (
    <div
      className="inline-grid shrink-0"
      style={{
        gridTemplateColumns: `repeat(${shape.cols}, ${size}px)`,
        gridTemplateRows: `repeat(${shape.rows}, ${size}px)`,
        gap: "1px",
      }}
    >
      {cells}
    </div>
  );
}

/* ──────────────────────────────────────────
   List data
   ────────────────────────────────────────── */

const FIT_LIST: { text: string; shapeIdx: number; color: string }[] = [
  { text: "Are a 7–8 figure business (or scaling toward it)", shapeIdx: 0, color: "#2DD4BF" },
  { text: "Have an active sales process with real lead volume", shapeIdx: 1, color: "#F59E0B" },
  { text: "Struggle with conversion consistency", shapeIdx: 2, color: "#14B8A6" },
  { text: "Rely on manual follow-ups, handoffs, or reporting", shapeIdx: 3, color: "#34D399" },
  { text: "Use multiple tools that don't integrate cleanly", shapeIdx: 5, color: "#818CF8" },
  { text: "Want long-term systems, not short-term fixes", shapeIdx: 6, color: "#FCD34D" },
  {
    text: "Prefer a behind-the-scenes technical partner over a public-facing agency",
    shapeIdx: 4,
    color: "#FB7185",
  },
];

const NOT_FIT_LIST: { text: string; shapeIdx: number }[] = [
  { text: "Are looking for a simple website or app build", shapeIdx: 1 },
  { text: "Need ad management, content, or branding services", shapeIdx: 2 },
  { text: "Want a fixed-price, one-off development project", shapeIdx: 0 },
  { text: "Are still experimenting with basic product–market fit", shapeIdx: 5 },
  { text: "Expect quick wins without process or system changes", shapeIdx: 4 },
];

/* ──────────────────────────────────────────
   Section
   ────────────────────────────────────────── */
export function ServicesPageQualifier() {
  const sectionRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const fadeIn = (el: HTMLElement, delay = 0) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              toggleActions: "play none none none",
            },
          }
        );
      };

      if (labelRef.current) fadeIn(labelRef.current);
      if (introRef.current) fadeIn(introRef.current, 0.05);

      if (headlineRef.current) {
        const chars = headlineRef.current.querySelectorAll(".split-char");
        gsap.fromTo(
          chars,
          { y: "110%", opacity: 0 },
          {
            y: "0%",
            opacity: 1,
            stagger: 0.012,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headlineRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (leftColRef.current) {
        gsap.fromTo(
          leftColRef.current,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: leftColRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (rightColRef.current) {
        gsap.fromTo(
          rightColRef.current,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: rightColRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (closingRef.current) fadeIn(closingRef.current);
    },
    { scope: sectionRef }
  );

  const words = "Designed for Teams That Take Systems Seriously".split(" ");

  return (
    <section
      ref={sectionRef}
      className="relative pt-24 md:pt-32 lg:pt-40 pb-16 md:pb-20 lg:pb-24"
      style={{ borderTop: `1px solid ${colors.stone[600]}18` }}
    >
      <Container>
        {/* Label */}
        <div ref={labelRef} className="mb-6" style={{ opacity: 0 }}>
          <span
            className="font-mono text-xs tracking-[0.28em] uppercase"
            style={{ color: colors.stone[600] }}
          >
            Who This Is For
          </span>
        </div>

        {/* Headline — much larger */}
        <div ref={headlineRef} className="mb-8 md:mb-10">
          <h2
            className="flex flex-wrap font-display text-chalk"
            style={{
              fontSize: "clamp(2.25rem, 5.5vw, 4.5rem)",
              lineHeight: 1.15,
              letterSpacing: "-0.015em",
            }}
          >
            {words.map((word, wi) => (
              <span
                key={wi}
                className="inline-block overflow-hidden mr-[0.28em]"
                style={{ paddingBottom: "0.18em" }}
              >
                {word.split("").map((char, ci) => (
                  <span
                    key={ci}
                    className="split-char inline-block"
                    style={{ opacity: 0 }}
                  >
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </h2>
        </div>

        {/* Intro */}
        <p
          ref={introRef}
          className="text-stone-400 max-w-3xl mb-14 md:mb-20"
          style={{
            opacity: 0,
            fontSize: "clamp(1rem, 1.6vw, 1.25rem)",
            lineHeight: 1.55,
          }}
        >
          Our services are built for businesses where growth is constrained by
          systems and execution — not by demand.
        </p>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 mb-14 md:mb-20">
          {/* Left: Strong Fit */}
          <div
            ref={leftColRef}
            className="p-8 md:p-10 lg:p-12 rounded-sm"
            style={{
              opacity: 0,
              border: `1px solid ${colors.accent}30`,
              backgroundColor: colors.surface,
            }}
          >
            <div className="flex items-center gap-3 mb-8 md:mb-10">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: colors.accent,
                  boxShadow: `0 0 8px ${colors.accent}`,
                }}
              />
              <span
                className="font-mono text-xs tracking-[0.28em] uppercase font-bold"
                style={{ color: colors.accent }}
              >
                Strong Fit
              </span>
            </div>

            <p
              className="text-chalk font-display mb-8 md:mb-10"
              style={{
                fontSize: "clamp(1.25rem, 2.2vw, 1.75rem)",
                lineHeight: 1.25,
              }}
            >
              This is a strong fit if you…
            </p>

            <ul className="flex flex-col gap-5 md:gap-6">
              {FIT_LIST.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-5"
                  style={{
                    fontSize: "clamp(1rem, 1.4vw, 1.125rem)",
                    lineHeight: 1.45,
                    color: colors.chalk,
                  }}
                >
                  <div
                    className="flex items-center justify-center shrink-0"
                    style={{ height: "1.45em", minWidth: "44px" }}
                  >
                    <TetroBullet
                      shape={SHAPES[item.shapeIdx]}
                      color={item.color}
                      size={10}
                    />
                  </div>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Not a Fit */}
          <div
            ref={rightColRef}
            className="p-8 md:p-10 lg:p-12 rounded-sm"
            style={{
              opacity: 0,
              border: `1px solid ${colors.stone[600]}30`,
              backgroundColor: colors.surface,
            }}
          >
            <div className="flex items-center gap-3 mb-8 md:mb-10">
              <div className="w-2 h-2 rounded-full bg-stone-600" />
              <span className="font-mono text-xs tracking-[0.28em] uppercase font-bold text-stone-600">
                Probably Not a Fit
              </span>
            </div>

            <p
              className="text-stone-200 font-display mb-8 md:mb-10"
              style={{
                fontSize: "clamp(1.25rem, 2.2vw, 1.75rem)",
                lineHeight: 1.25,
              }}
            >
              This is probably not a fit if you…
            </p>

            <ul className="flex flex-col gap-5 md:gap-6">
              {NOT_FIT_LIST.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-5"
                  style={{
                    fontSize: "clamp(1rem, 1.4vw, 1.125rem)",
                    lineHeight: 1.45,
                    color: colors.stone[400],
                  }}
                >
                  <div
                    className="flex items-center justify-center shrink-0"
                    style={{ height: "1.45em", minWidth: "44px" }}
                  >
                    <TetroBullet
                      shape={SHAPES[item.shapeIdx]}
                      color={colors.stone[600]}
                      size={10}
                      muted
                    />
                  </div>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>

            <p
              className="mt-10 md:mt-12 italic text-right"
              style={{
                fontSize: "clamp(0.875rem, 1.2vw, 1rem)",
                color: colors.stone[600],
              }}
            >
              This is not negative — it&apos;s clarity.
            </p>
          </div>
        </div>

        {/* Closing line */}
        <p
          ref={closingRef}
          className="font-display"
          style={{
            opacity: 0,
            color: colors.accent,
            fontSize: "clamp(1.125rem, 2vw, 1.625rem)",
            lineHeight: 1.35,
          }}
        >
          We work best with teams that view systems as strategic assets — not
          just tools.
        </p>
      </Container>
    </section>
  );
}
