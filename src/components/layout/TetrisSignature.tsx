"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { colors, brandAccents } from "@/lib/theme";

const CELL = 7;
const GAP = 1.5;
const COLS = 5;
const ROWS = 3;

const WIDTH = COLS * CELL + (COLS - 1) * GAP;
const HEIGHT = ROWS * CELL + (ROWS - 1) * GAP;
const BASELINE_Y = (ROWS - 1) * (CELL + GAP);

const BASELINE_COLORS = [
  colors.accent,
  colors.ember,
  colors.accentMuted,
  colors.accent,
  colors.ember,
];

// Pre-baked sequence of falls — varied colors and columns so the loop reads as random.
const SEQUENCE: { col: number; colorIdx: number }[] = [
  { col: 2, colorIdx: 0 },
  { col: 0, colorIdx: 1 },
  { col: 4, colorIdx: 2 },
  { col: 1, colorIdx: 0 },
  { col: 3, colorIdx: 1 },
  { col: 0, colorIdx: 2 },
];

export function TetrisSignature() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pieceRef = useRef<SVGRectElement>(null);
  const baselineRefs = useRef<(SVGRectElement | null)[]>([]);

  useGSAP(
    () => {
      const piece = pieceRef.current;
      const baseline = baselineRefs.current.filter(
        (el): el is SVGRectElement => el !== null
      );
      if (!piece || baseline.length !== COLS) return;

      const masterTl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });

      SEQUENCE.forEach(({ col, colorIdx }) => {
        const color = brandAccents[colorIdx];
        const targetX = col * (CELL + GAP) + 0.5;
        const targetY = BASELINE_Y + 0.5;

        masterTl
          // Spawn piece above the canvas with the chosen color
          .set(piece, {
            attr: { x: targetX, y: -CELL, fill: color, stroke: color },
            opacity: 1,
          })
          // Drop with a bounce
          .to(piece, {
            attr: { y: targetY },
            duration: 0.45,
            ease: "bounce.out",
          })
          // Brief settle
          .to({}, { duration: 0.45 })
          // Row clear: flash all baseline cells + the landed piece chalk
          .to(
            baseline,
            { attr: { fill: colors.chalk }, duration: 0.1, stagger: 0.04 },
            "lineClear"
          )
          .to(
            piece,
            { attr: { fill: colors.chalk, stroke: colors.chalk }, duration: 0.1 },
            "lineClear"
          )
          // Drain back to outlined
          .to(
            [...baseline, piece],
            { attr: { fill: "transparent" }, duration: 0.3 },
            "+=0.05"
          )
          // Hide piece for the next cycle
          .set(piece, { opacity: 0 })
          // Pause before the next drop
          .to({}, { duration: 0.35 });
      });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="opacity-70"
      aria-hidden="true"
      title="Systems running"
    >
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{ overflow: "visible" }}
      >
        {/* Baseline row — five outlined cells */}
        {Array.from({ length: COLS }).map((_, i) => {
          const x = i * (CELL + GAP);
          return (
            <rect
              key={i}
              ref={(el) => {
                baselineRefs.current[i] = el;
              }}
              x={x + 0.5}
              y={BASELINE_Y + 0.5}
              width={CELL - 1}
              height={CELL - 1}
              fill="transparent"
              stroke={BASELINE_COLORS[i]}
              strokeWidth={1}
            />
          );
        })}

        {/* Falling piece — position, color, and opacity driven entirely by GSAP */}
        <rect
          ref={pieceRef}
          x={0.5}
          y={-CELL}
          width={CELL - 1}
          height={CELL - 1}
          fill={brandAccents[0]}
          stroke={brandAccents[0]}
          strokeWidth={1}
          opacity={0}
        />
      </svg>
    </div>
  );
}
