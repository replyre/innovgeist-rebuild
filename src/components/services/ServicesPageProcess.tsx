"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Container } from "@/components/ui/Container";
import { colors } from "@/lib/theme";

/* ─── Step data ─── */
const STEPS = [
  {
    num: "01",
    title: "Discovery & System Diagnosis",
    intro:
      "Every engagement starts with a focused discovery call. During this phase, we:",
    items: [
      "Understand your business goals and constraints",
      "Map existing sales, marketing, and operational workflows",
      "Identify conversion bottlenecks and manual friction",
      "Assess data quality and system readiness",
    ],
    close: "The output is clarity, not a rushed proposal.",
    color: "#2DD4BF",
    tag: "DIAGNOSE",
  },
  {
    num: "02",
    title: "System Design & Architecture",
    intro:
      "Based on the diagnosis, we design a system architecture tailored to your reality. This typically includes:",
    items: [
      "Workflow and automation design",
      "Integration planning across tools",
      "AI application scoping (where appropriate)",
      "Clear implementation priorities",
    ],
    close: "Nothing is built until the system makes sense on paper.",
    color: "#FCD34D",
    tag: "DESIGN",
  },
  {
    num: "03",
    title: "Build, Integrate & Optimize",
    intro:
      "Once the system is designed, we engineer and integrate it into your existing stack. This phase focuses on:",
    items: [
      "Reliability over speed",
      "Clean integrations and data flow",
      "Gradual rollout and validation",
      "Continuous refinement based on real usage",
    ],
    close: "Systems are designed to evolve as your business grows.",
    color: "#F59E0B",
    tag: "SHIP",
  },
];

/* ══════════════════════════════════════════
   PIECE primitives (reused across vizs)
   ══════════════════════════════════════════ */
type Shape = [number, number][];

const PIECES: Record<string, { cells: Shape; cols: number; rows: number }> = {
  I_H: { cells: [[0, 0], [0, 1], [0, 2], [0, 3]], cols: 4, rows: 1 },
  I_V: { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], cols: 1, rows: 4 },
  T: { cells: [[0, 1], [1, 0], [1, 1], [1, 2]], cols: 3, rows: 2 },
  O: { cells: [[0, 0], [0, 1], [1, 0], [1, 1]], cols: 2, rows: 2 },
  L: { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], cols: 2, rows: 3 },
  Z: { cells: [[0, 0], [0, 1], [1, 1], [1, 2]], cols: 3, rows: 2 },
  S: { cells: [[0, 1], [0, 2], [1, 0], [1, 1]], cols: 3, rows: 2 },
  J: { cells: [[0, 1], [1, 1], [2, 0], [2, 1]], cols: 2, rows: 3 },
};

const CELL_PX = 22;

function renderPiece(
  shape: { cells: Shape; cols: number; rows: number },
  color: string,
  cellSize = CELL_PX,
  filled = true
): React.ReactNode {
  const set = new Set(shape.cells.map(([r, c]) => `${r}-${c}`));
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${shape.cols}, ${cellSize}px)`,
        gridTemplateRows: `repeat(${shape.rows}, ${cellSize}px)`,
        gap: "2px",
      }}
    >
      {Array.from({ length: shape.rows * shape.cols }).map((_, i) => {
        const r = Math.floor(i / shape.cols);
        const c = i % shape.cols;
        const on = set.has(`${r}-${c}`);
        if (!on) return <div key={i} />;
        return (
          <div
            key={i}
            style={
              filled
                ? {
                    backgroundColor: color,
                    boxShadow: `inset 1.5px 1.5px 0 rgba(255,255,255,0.32), inset -1.5px -1.5px 0 rgba(0,0,0,0.3)`,
                    border: `1px solid ${color}`,
                  }
                : {
                    backgroundColor: "transparent",
                    border: `1px dashed ${color}80`,
                  }
            }
          />
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════
   VIZ 1 — DISCOVERY
   Two horizontal ground lines below a slot
   shaped like a T. Pieces cycle above trying
   to fit: Z fails, L fails, T snaps in.
   ══════════════════════════════════════════ */
function VizDiscovery({ color }: { color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const BIG = 30; // bigger blocks

  useGSAP(
    () => {
      if (!ref.current) return;
      const tries = Array.from(
        ref.current.querySelectorAll<HTMLElement>("[data-try]")
      );
      const success = ref.current.querySelector<HTMLElement>("[data-success]");
      const slot = ref.current.querySelector<HTMLElement>("[data-slot]");
      const scanLabel = ref.current.querySelector<HTMLElement>("[data-scan]");
      const fitLabel = ref.current.querySelector<HTMLElement>("[data-fit]");
      const scanDot = ref.current.querySelector<HTMLElement>("[data-scan-dot]");
      const fitDot = ref.current.querySelector<HTMLElement>("[data-fit-dot]");
      if (!tries.length || !success || !slot || !scanLabel || !fitLabel) return;

      const dim = colors.stone[600];
      const bright = color;

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });

      // Reset
      tl.set([...tries, success], { y: -160, opacity: 0, x: 0, rotate: 0 });
      tl.set(slot, { opacity: 0.4 });
      // SCAN active, FIT dim
      tl.set(scanLabel, { color: bright, fontWeight: 700 });
      tl.set(fitLabel, { color: dim, fontWeight: 400 });
      if (scanDot)
        tl.set(scanDot, { backgroundColor: bright, boxShadow: `0 0 8px ${bright}` });
      if (fitDot)
        tl.set(fitDot, { backgroundColor: dim, boxShadow: "none" });

      // Each "try" — slide in, shake, reject (SCAN stays active)
      tries.forEach((t) => {
        tl.to(t, { y: 0, opacity: 1, duration: 0.4, ease: "power2.in" });
        tl.to(t, { x: -8, duration: 0.06, ease: "power1.inOut" });
        tl.to(t, { x: 8, duration: 0.06, ease: "power1.inOut" });
        tl.to(t, { x: -5, duration: 0.06, ease: "power1.inOut" });
        tl.to(t, { x: 0, duration: 0.06, ease: "power1.inOut" });
        tl.to(t, {
          x: 100,
          opacity: 0,
          rotate: 22,
          duration: 0.45,
          ease: "power2.in",
        });
      });

      // Success piece — drop in cleanly (waits for full landing before next steps)
      tl.to(success, { y: 0, opacity: 1, duration: 0.55, ease: "power2.in" });

      // Piece has landed → slot lights up + labels swap, all synced together
      tl.to(slot, { opacity: 1, duration: 0.25 });
      tl.to(
        scanLabel,
        { color: dim, fontWeight: 400, duration: 0.3 },
        "<"
      );
      tl.to(
        fitLabel,
        { color: bright, fontWeight: 700, duration: 0.3 },
        "<"
      );
      if (scanDot)
        tl.to(
          scanDot,
          { backgroundColor: dim, boxShadow: "none", duration: 0.3 },
          "<"
        );
      if (fitDot)
        tl.to(
          fitDot,
          {
            backgroundColor: bright,
            boxShadow: `0 0 10px ${bright}`,
            duration: 0.3,
          },
          "<"
        );
      tl.to(
        success,
        {
          filter: `drop-shadow(0 0 14px ${color})`,
          duration: 0.3,
        },
        "<"
      );
      tl.to({}, { duration: 1.0 });

      // Reset glow + fade
      tl.to([success, slot], { opacity: 0, duration: 0.4 });
    },
    { scope: ref }
  );

  // Pre-calc dims based on BIG cell size
  const tShape = PIECES.T;
  const zShape = PIECES.Z;
  const lShape = PIECES.L;
  const STAGE_W = 380;
  const STAGE_H = 600;
  const tWidth = tShape.cols * BIG + (tShape.cols - 1) * 2;
  const tHeight = tShape.rows * BIG + (tShape.rows - 1) * 2;
  const zWidth = zShape.cols * BIG + (zShape.cols - 1) * 2;
  const zHeight = zShape.rows * BIG + (zShape.rows - 1) * 2;
  const lWidth = lShape.cols * BIG + (lShape.cols - 1) * 2;
  const lHeight = lShape.rows * BIG + (lShape.rows - 1) * 2;
  const slotLeft = Math.round((STAGE_W - tWidth) / 2);
  // Ground anchored near the bottom; labels below
  const groundTop = STAGE_H - 190;
  const slotTop = groundTop - tHeight - 6;
  const slotBottom = slotTop + tHeight;
  // Each try-piece sits so its BOTTOM aligns with slotBottom — stays above the line
  const zTop = slotBottom - zHeight;
  const zLeft = Math.round((STAGE_W - zWidth) / 2);
  const lTop = slotBottom - lHeight;
  const lLeft = Math.round((STAGE_W - lWidth) / 2);

  return (
    <div
      ref={ref}
      className="relative w-full h-full flex items-stretch justify-center"
    >
      <div className="relative" style={{ width: STAGE_W, height: STAGE_H }}>
        {/* Try-pieces — each positioned so its bottom = slot bottom */}
        <div
          data-try
          className="absolute"
          style={{ left: zLeft, top: zTop, opacity: 0 }}
        >
          {renderPiece(PIECES.Z, "#FB7185", BIG)}
        </div>
        <div
          data-try
          className="absolute"
          style={{ left: lLeft, top: lTop, opacity: 0 }}
        >
          {renderPiece(PIECES.L, "#818CF8", BIG)}
        </div>

        {/* Slot outline (dashed) — where the T fits */}
        <div
          data-slot
          className="absolute"
          style={{ left: slotLeft, top: slotTop }}
        >
          {renderPiece(PIECES.T, color, BIG, false)}
        </div>

        {/* Success piece — T snaps in */}
        <div
          data-success
          className="absolute"
          style={{ left: slotLeft, top: slotTop, opacity: 0 }}
        >
          {renderPiece(PIECES.T, color, BIG)}
        </div>

        {/* Ground lines */}
        <div
          className="absolute left-0 right-0"
          style={{
            top: groundTop,
            height: "1px",
            background: `linear-gradient(to right, transparent, ${color}80, transparent)`,
          }}
        />
        <div
          className="absolute left-0 right-0"
          style={{
            top: groundTop + 18,
            height: "1px",
            background: `linear-gradient(to right, transparent, ${colors.stone[600]}80, transparent)`,
          }}
        />

        {/* Labels with status dots */}
        <div
          className="absolute left-0 right-0 flex justify-between items-center font-mono"
          style={{
            top: groundTop + 36,
            fontSize: "11px",
            letterSpacing: "0.24em",
          }}
        >
          <div className="flex items-center gap-2">
            <span
              data-scan-dot
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
            />
            <span data-scan style={{ color }}>SCAN</span>
          </div>
          <div className="flex items-center gap-2">
            <span data-fit style={{ color: colors.stone[600] }}>
              FIT FOUND
            </span>
            <span
              data-fit-dot
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: colors.stone[600] }}
            />
          </div>
        </div>

      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   VIZ 2 — DESIGN
   A dashed blueprint outline + pieces snap
   into pre-defined positions to fulfill it.
   ══════════════════════════════════════════ */
function VizDesign({ color }: { color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const D_CELL = 28;

  // Layout — 4 component pieces placed across the stage.
  // Each piece has a slide-in direction so it docks into its outline.
  const positions: {
    left: number;
    top: number;
    shape: keyof typeof PIECES;
    color: string;
    from: "left" | "right" | "top" | "bottom";
  }[] = [
    { left: 50, top: 110, shape: "L", color: color, from: "left" },
    { left: 215, top: 80, shape: "I_V", color: "#2DD4BF", from: "top" },
    { left: 260, top: 280, shape: "O", color: "#818CF8", from: "right" },
    { left: 90, top: 360, shape: "T", color: "#FB7185", from: "bottom" },
  ];

  useGSAP(
    () => {
      if (!ref.current) return;
      const fillers = Array.from(
        ref.current.querySelectorAll<HTMLElement>("[data-fill]")
      );
      const outlines = Array.from(
        ref.current.querySelectorAll<HTMLElement>("[data-outline]")
      );
      const tag = ref.current.querySelector<HTMLElement>("[data-tag]");
      if (!fillers.length) return;

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });

      // Reset to off-stage starting positions based on `from`
      const offsetsFor = (i: number) => {
        const from = positions[i].from;
        if (from === "left") return { x: -240, y: 0 };
        if (from === "right") return { x: 240, y: 0 };
        if (from === "top") return { x: 0, y: -240 };
        return { x: 0, y: 240 };
      };

      fillers.forEach((f, i) => {
        const off = offsetsFor(i);
        tl.set(f, { x: off.x, y: off.y, opacity: 0, rotate: 0 }, 0);
      });
      tl.set(outlines, { opacity: 0 }, 0);
      tl.set(tag, { opacity: 0 }, 0);

      // Blueprint outlines fade in all together (the empty plan)
      tl.to(outlines, {
        opacity: 1,
        duration: 0.5,
        ease: "power2.out",
      });
      tl.to({}, { duration: 0.4 });

      // Pieces slide in ONE BY ONE with a clear pause between each
      fillers.forEach((f) => {
        tl.to(f, {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: "back.out(1.5)",
        });
        tl.to({}, { duration: 0.35 });
      });

      // Confirmation tag — only after every piece is in
      tl.to(tag, { opacity: 1, duration: 0.3 });

      // Hold the completed blueprint
      tl.to({}, { duration: 1.2 });

      // Reset — pieces fly back out in the order they came, outlines + tag fade
      fillers.forEach((f, i) => {
        const off = offsetsFor(i);
        tl.to(f, {
          x: off.x,
          y: off.y,
          opacity: 0,
          duration: 0.35,
          ease: "power2.in",
        });
      });
      tl.to([outlines, tag], {
        opacity: 0,
        duration: 0.35,
      });
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      className="relative w-full h-full flex items-stretch justify-center"
    >
      <div className="relative overflow-hidden" style={{ width: 380, height: 600 }}>
        {/* Outline (blueprint) — placed first so fills sit on top */}
        {positions.map((p, i) => (
          <div
            key={`o-${i}`}
            data-outline
            className="absolute"
            style={{ left: p.left, top: p.top }}
          >
            {renderPiece(PIECES[p.shape], p.color, D_CELL, false)}
          </div>
        ))}

        {/* Filled pieces — slide in from off-stage */}
        {positions.map((p, i) => (
          <div
            key={`f-${i}`}
            data-fill
            className="absolute"
            style={{ left: p.left, top: p.top }}
          >
            {renderPiece(PIECES[p.shape], p.color, D_CELL)}
          </div>
        ))}

        {/* Labels */}
        <div
          className="absolute left-0 font-mono"
          style={{
            bottom: 20,
            fontSize: "11px",
            color: colors.stone[600],
            letterSpacing: "0.24em",
          }}
        >
          BLUEPRINT
        </div>
        <div
          data-tag
          className="absolute right-0 font-mono flex items-center gap-2"
          style={{
            bottom: 20,
            fontSize: "11px",
            color,
            letterSpacing: "0.24em",
            fontWeight: 700,
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
          />
          ARCH OK
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   VIZ 3 — BUILD
   Pieces drop from top, stack in 4-col grid,
   row fills → flash + clear, score ticks up.
   ══════════════════════════════════════════ */
function VizBuild({ color }: { color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const B_CELL = 48; // big chunky blocks

  // Big 4x4 block — 4 tetrominoes pack perfectly into 16 cells:
  //   top row     = I_H
  //   middle rows = O (left) + O (right)
  //   bottom row  = I_H
  const STAGE_W = 380;
  const STAGE_H = 600;
  const blockW = 4 * B_CELL + 3 * 2; // 4 cells across with 2px gaps
  const blockH = 4 * B_CELL + 3 * 2;
  const blockLeft = Math.round((STAGE_W - blockW) / 2);
  const cellStep = B_CELL + 2;
  // Vertically centered in the stage
  const blockTop = Math.round((STAGE_H - blockH) / 2);
  // Build order (drops in this sequence)
  const dropTargets: {
    shape: keyof typeof PIECES;
    color: string;
    left: number;
    top: number;
  }[] = [
    // 1. Bottom I — foundation
    {
      shape: "I_H",
      color: color,
      left: blockLeft,
      top: blockTop + 3 * cellStep,
    },
    // 2. Left O
    {
      shape: "O",
      color: "#2DD4BF",
      left: blockLeft,
      top: blockTop + 1 * cellStep,
    },
    // 3. Right O
    {
      shape: "O",
      color: "#818CF8",
      left: blockLeft + 2 * cellStep,
      top: blockTop + 1 * cellStep,
    },
    // 4. Top I — caps the block
    {
      shape: "I_H",
      color: "#FCD34D",
      left: blockLeft,
      top: blockTop,
    },
  ];

  useGSAP(
    () => {
      if (!ref.current) return;
      const drops = Array.from(
        ref.current.querySelectorAll<HTMLElement>("[data-drop]")
      );
      const frame = ref.current.querySelector<HTMLElement>("[data-frame]");
      const buildLabel = ref.current.querySelector<HTMLElement>("[data-build]");
      const buildDot = ref.current.querySelector<HTMLElement>("[data-build-dot]");
      const shipLabel = ref.current.querySelector<HTMLElement>("[data-ship]");
      const shipDot = ref.current.querySelector<HTMLElement>("[data-ship-dot]");
      const counter = ref.current.querySelector<HTMLElement>("[data-count]");
      if (!drops.length || !buildLabel || !shipLabel) return;

      const dim = colors.stone[600];
      const bright = color;

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });

      // Reset
      tl.set(drops, { y: -260, opacity: 0 });
      tl.set(frame, { opacity: 0.5, boxShadow: "none" });
      tl.set(buildLabel, { color: bright, fontWeight: 700 });
      tl.set(shipLabel, { color: dim, fontWeight: 400 });
      if (buildDot)
        tl.set(buildDot, {
          backgroundColor: bright,
          boxShadow: `0 0 8px ${bright}`,
        });
      if (shipDot) tl.set(shipDot, { backgroundColor: dim, boxShadow: "none" });
      if (counter) tl.set(counter, { textContent: "0/4" });

      // Drop pieces ONE BY ONE, settling on the stack
      drops.forEach((d, i) => {
        tl.to(d, { opacity: 1, duration: 0.12 });
        tl.to(
          d,
          {
            y: 0,
            duration: 0.55,
            ease: "bounce.out",
          },
          "<"
        );
        if (counter) {
          tl.to(
            counter,
            {
              duration: 0.3,
              textContent: `${i + 1}/4`,
            },
            ">-0.1"
          );
        }
        tl.to({}, { duration: 0.25 }); // brief pause between drops
      });

      // Block complete — flash frame, toggle BUILD → SHIPPED
      tl.to(frame, {
        opacity: 1,
        boxShadow: `0 0 28px ${color}80, inset 0 0 0 1px ${color}`,
        duration: 0.3,
      });
      tl.to(buildLabel, { color: dim, fontWeight: 400, duration: 0.3 }, "<");
      tl.to(shipLabel, { color: bright, fontWeight: 700, duration: 0.3 }, "<");
      if (buildDot)
        tl.to(
          buildDot,
          { backgroundColor: dim, boxShadow: "none", duration: 0.3 },
          "<"
        );
      if (shipDot)
        tl.to(
          shipDot,
          {
            backgroundColor: bright,
            boxShadow: `0 0 10px ${bright}`,
            duration: 0.3,
          },
          "<"
        );

      // Hold the completed structure
      tl.to({}, { duration: 1.2 });

      // Reset — pieces fade up, frame dims, labels swap back
      tl.to(drops, {
        opacity: 0,
        y: -260,
        duration: 0.45,
        stagger: 0.04,
        ease: "power2.in",
      });
      tl.to(frame, { opacity: 0.5, boxShadow: "none", duration: 0.35 }, "<");
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      className="relative w-full h-full flex items-stretch justify-center"
    >
      <div
        className="relative overflow-hidden"
        style={{ width: STAGE_W, height: STAGE_H }}
      >
        {/* Block frame (outline) — shows where the structure lands */}
        <div
          data-frame
          className="absolute rounded-sm"
          style={{
            left: blockLeft - 6,
            top: blockTop - 6,
            width: blockW + 12,
            height: blockW + 12,
            border: `1px dashed ${color}50`,
          }}
        />

        {/* Pieces — dropped in order */}
        {dropTargets.map((d, i) => (
          <div
            key={i}
            data-drop
            className="absolute"
            style={{ left: d.left, top: d.top, opacity: 0 }}
          >
            {renderPiece(PIECES[d.shape], d.color, B_CELL)}
          </div>
        ))}

        {/* Counter chip — top of stage */}
        <div
          className="absolute font-mono flex items-center gap-2"
          style={{
            top: blockTop - 50,
            left: blockLeft,
            fontSize: "11px",
            letterSpacing: "0.22em",
            color: colors.stone[600],
          }}
        >
          <span>BLOCKS</span>
          <span
            data-count
            style={{ color, fontWeight: 700, fontSize: "13px" }}
          >
            0/4
          </span>
        </div>

        {/* Bottom status labels */}
        <div
          className="absolute left-0 right-0 flex justify-between items-center font-mono"
          style={{
            bottom: 70,
            fontSize: "11px",
            letterSpacing: "0.24em",
          }}
        >
          <div className="flex items-center gap-2">
            <span
              data-build-dot
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
            />
            <span data-build style={{ color }}>BUILD</span>
          </div>
          <div className="flex items-center gap-2">
            <span data-ship style={{ color: colors.stone[600] }}>
              SHIPPED
            </span>
            <span
              data-ship-dot
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: colors.stone[600] }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Step content (right side)
   ══════════════════════════════════════════ */
function StepContent({
  step,
  index,
}: {
  step: (typeof STEPS)[number];
  index: number;
}) {
  return (
    <div className="flex flex-col gap-5 md:gap-6 max-w-2xl">
      {/* Step number + tag */}
      <div className="flex items-baseline gap-4">
        <span
          className="font-mono font-bold tracking-wider"
          style={{
            color: step.color,
            fontSize: "clamp(3rem, 6vw, 5rem)",
            lineHeight: 1,
            textShadow: `0 0 24px ${step.color}40`,
          }}
        >
          {step.num}
        </span>
        <div
          className="flex flex-col"
          style={{ color: step.color }}
        >
          <span className="font-mono text-[10px] tracking-[0.28em] uppercase font-bold">
            STAGE
          </span>
          <span
            className="font-mono text-xs tracking-[0.22em] uppercase font-bold mt-1"
            style={{ color: `${step.color}90` }}
          >
            {step.tag}
          </span>
        </div>
        <div className="flex-1 ml-4 hidden md:flex items-center gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1 flex-1 rounded-full"
              style={{
                backgroundColor:
                  i <= index ? step.color : `${colors.stone[600]}30`,
                boxShadow: i === index ? `0 0 8px ${step.color}` : "none",
              }}
            />
          ))}
        </div>
      </div>

      {/* Title */}
      <h3
        className="font-display text-chalk"
        style={{
          fontSize: "clamp(1.75rem, 3.6vw, 2.75rem)",
          lineHeight: 1.1,
          letterSpacing: "-0.015em",
        }}
      >
        {step.title}
      </h3>

      {/* Intro */}
      <p
        className="text-stone-400"
        style={{
          fontSize: "clamp(0.9375rem, 1.4vw, 1.125rem)",
          lineHeight: 1.55,
        }}
      >
        {step.intro}
      </p>

      {/* Items */}
      <ul className="flex flex-col gap-3 mt-1">
        {step.items.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-3"
            style={{
              fontSize: "clamp(0.9375rem, 1.3vw, 1.0625rem)",
              color: colors.stone[100],
              lineHeight: 1.45,
            }}
          >
            <span
              className="mt-[8px] shrink-0 w-2 h-2 rounded-sm"
              style={{
                backgroundColor: step.color,
                boxShadow: `0 0 6px ${step.color}80`,
              }}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {/* Closing */}
      <p
        className="font-display mt-3"
        style={{
          color: step.color,
          fontSize: "clamp(1.0625rem, 1.5vw, 1.25rem)",
          lineHeight: 1.35,
          letterSpacing: "-0.005em",
        }}
      >
        {step.close}
      </p>
    </div>
  );
}

function StepViz({ index, color }: { index: number; color: string }) {
  if (index === 0) return <VizDiscovery color={color} />;
  if (index === 1) return <VizDesign color={color} />;
  return <VizBuild color={color} />;
}

/* ══════════════════════════════════════════
   Mobile fallback — stacked steps, no pin
   ══════════════════════════════════════════ */
function StackedFallback() {
  return (
    <div className="lg:hidden flex flex-col gap-14">
      {STEPS.map((step, i) => (
        <div
          key={step.num}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
        >
          <div className="h-[320px] md:h-[380px] flex items-center justify-center">
            <StepViz index={i} color={step.color} />
          </div>
          <StepContent step={step} index={i} />
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════
   Section root
   ══════════════════════════════════════════ */
export function ServicesPageProcess() {
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const pinnedSectionRef = useRef<HTMLDivElement>(null);

  // Pinned crossfade timeline (desktop only)
  useGSAP(
    () => {
      if (!pinnedSectionRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const wrapper = pinnedSectionRef.current!;
        const vizLayers =
          wrapper.querySelectorAll<HTMLElement>("[data-viz-layer]");
        const contentLayers =
          wrapper.querySelectorAll<HTMLElement>("[data-content-layer]");
        if (vizLayers.length < 3 || contentLayers.length < 3) return;

        gsap.set(vizLayers[0], { opacity: 1 });
        gsap.set(contentLayers[0], { opacity: 1 });
        gsap.set([vizLayers[1], vizLayers[2]], { opacity: 0 });
        gsap.set([contentLayers[1], contentLayers[2]], { opacity: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: "top top",
            end: "+=260%",
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
          },
        });

        // Hold 0
        tl.to({}, { duration: 1 });
        // 0 -> 1
        tl.to([vizLayers[0], contentLayers[0]], {
          opacity: 0,
          duration: 0.5,
        });
        tl.to(
          [vizLayers[1], contentLayers[1]],
          { opacity: 1, duration: 0.5 },
          "<"
        );
        // Hold 1
        tl.to({}, { duration: 1 });
        // 1 -> 2
        tl.to([vizLayers[1], contentLayers[1]], {
          opacity: 0,
          duration: 0.5,
        });
        tl.to(
          [vizLayers[2], contentLayers[2]],
          { opacity: 1, duration: 0.5 },
          "<"
        );
        // Hold 2
        tl.to({}, { duration: 1 });
      });
    },
    { scope: pinnedSectionRef }
  );

  useGSAP(
    () => {
      if (!rootRef.current) return;
      const fadeIn = (el: HTMLElement, delay = 0) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 87%",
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
            stagger: 0.01,
            duration: 0.55,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headlineRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    },
    { scope: rootRef }
  );

  const words = "A Structured, Consultative Engagement Model".split(" ");

  return (
    <div ref={rootRef} style={{ borderTop: `1px solid ${colors.stone[600]}18` }}>
      <section className="relative pt-8 md:pt-10 lg:pt-12">
        <Container>
          {/* Label */}
          <div ref={labelRef} className="mb-5" style={{ opacity: 0 }}>
            <span
              className="font-mono text-xs tracking-[0.28em] uppercase"
              style={{ color: colors.stone[600] }}
            >
              How It Works
            </span>
          </div>

          {/* Headline */}
          <div ref={headlineRef} className="mb-5">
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
            className="text-stone-400 max-w-3xl mb-12 md:mb-16"
            style={{
              opacity: 0,
              fontSize: "clamp(1rem, 1.6vw, 1.25rem)",
              lineHeight: 1.55,
            }}
          >
            We don&apos;t start by building. Every engagement begins with
            understanding how your systems, teams, and revenue workflows actually
            operate — scroll to walk through each stage.
          </p>
        </Container>
      </section>

      {/* Pinned crossfading stages (desktop) */}
      <section
        ref={pinnedSectionRef}
        className="relative hidden lg:block"
        style={{ minHeight: "100vh" }}
      >
        <div className="relative h-screen flex items-center overflow-hidden">
          <Container className="relative z-10 w-full">
            <div className="grid grid-cols-[2fr_3fr] gap-12 items-stretch">
              {/* LEFT viz layers */}
              <div className="relative h-[600px] flex items-stretch justify-stretch">
                {STEPS.map((step, i) => (
                  <div
                    key={`viz-${i}`}
                    data-viz-layer={i}
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ opacity: 0 }}
                  >
                    <StepViz index={i} color={step.color} />
                  </div>
                ))}
              </div>

              {/* RIGHT content layers */}
              <div className="relative min-h-[600px]">
                {STEPS.map((step, i) => (
                  <div
                    key={`content-${i}`}
                    data-content-layer={i}
                    className="absolute inset-0 flex items-start pt-2"
                    style={{ opacity: 0 }}
                  >
                    <StepContent step={step} index={i} />
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </div>
      </section>

      {/* Mobile fallback — stacked */}
      <section className="relative lg:hidden pb-20 md:pb-28">
        <Container>
          <StackedFallback />
        </Container>
      </section>

    </div>
  );
}
