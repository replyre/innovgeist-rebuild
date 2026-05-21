"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { Container } from "@/components/ui/Container";
import { colors } from "@/lib/theme";

/* ══════════════════════════════════════════
   PIECE — single tetromino, clean & solid.
   ══════════════════════════════════════════ */
type Shape = [number, number][];

const SHAPES: Record<string, { cells: Shape; cols: number; rows: number }> = {
  I_H: { cells: [[0, 0], [0, 1], [0, 2], [0, 3]], cols: 4, rows: 1 },
  I_V: { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], cols: 1, rows: 4 },
  T: { cells: [[0, 1], [1, 0], [1, 1], [1, 2]], cols: 3, rows: 2 },
  O: { cells: [[0, 0], [0, 1], [1, 0], [1, 1]], cols: 2, rows: 2 },
  L: { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], cols: 2, rows: 3 },
  J: { cells: [[0, 1], [1, 1], [2, 0], [2, 1]], cols: 2, rows: 3 },
  S: { cells: [[0, 1], [0, 2], [1, 0], [1, 1]], cols: 3, rows: 2 },
  Z: { cells: [[0, 0], [0, 1], [1, 1], [1, 2]], cols: 3, rows: 2 },
};

function Piece({
  shape,
  color,
  cellSize = 24,
  className,
  rotate = 0,
}: {
  shape: { cells: Shape; cols: number; rows: number };
  color: string;
  cellSize?: number;
  className?: string;
  rotate?: number;
}) {
  const filled = new Set(shape.cells.map(([r, c]) => `${r}-${c}`));
  return (
    <div
      className={className}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${shape.cols}, ${cellSize}px)`,
        gridTemplateRows: `repeat(${shape.rows}, ${cellSize}px)`,
        gap: "2px",
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
      }}
    >
      {Array.from({ length: shape.rows * shape.cols }).map((_, i) => {
        const r = Math.floor(i / shape.cols);
        const c = i % shape.cols;
        const on = filled.has(`${r}-${c}`);
        return (
          <div
            key={i}
            style={
              on
                ? {
                    backgroundColor: color,
                    boxShadow: `inset 1.5px 1.5px 0 rgba(255,255,255,0.32), inset -1.5px -1.5px 0 rgba(0,0,0,0.3)`,
                    border: `1px solid ${color}`,
                  }
                : undefined
            }
          />
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════
   VIZ — rotating piece (blinks through rotations)
   ══════════════════════════════════════════ */
const CELL = 44;

function VizRotate({
  color,
  shapeKey,
  startDelay = 0,
}: {
  color: string;
  shapeKey: keyof typeof SHAPES;
  startDelay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const piece = ref.current.querySelector<HTMLElement>(".vr-piece");
      if (!piece) return;
      const tl = gsap.timeline({ repeat: -1, delay: startDelay });
      const rotations = [0, 90, 180, 270];
      const hold = 1.0;
      const blink = 0.12;

      tl.set(piece, { rotate: rotations[0], opacity: 1 });
      tl.to({}, { duration: hold });
      for (let i = 1; i < rotations.length; i++) {
        tl.to(piece, { opacity: 0, duration: blink, ease: "power2.in" });
        tl.set(piece, { rotate: rotations[i] });
        tl.to(piece, { opacity: 1, duration: blink, ease: "power2.out" });
        tl.to({}, { duration: hold });
      }
      tl.to(piece, { opacity: 0, duration: blink, ease: "power2.in" });
      tl.set(piece, { rotate: rotations[0] });
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      className="relative flex items-center justify-center w-full h-full"
    >
      <Piece
        shape={SHAPES[shapeKey]}
        color={color}
        cellSize={CELL}
        className="vr-piece"
      />
    </div>
  );
}

/* ══════════════════════════════════════════
   Static rotating bullet — the area's piece
   at a fixed rotation, used inside the dive.
   ══════════════════════════════════════════ */
function TetroBulletRotated({
  shape,
  color,
  rotate,
}: {
  shape: { cells: Shape; cols: number; rows: number };
  color: string;
  rotate: number;
}) {
  return (
    <div
      className="flex items-center justify-center shrink-0"
      style={{ height: "1.55em", minWidth: "32px" }}
    >
      <Piece shape={shape} color={color} cellSize={6} rotate={rotate} />
    </div>
  );
}

/* ══════════════════════════════════════════
   Service area data — merged with deep dive
   ══════════════════════════════════════════ */
interface ServiceArea {
  num: string;
  title: string;
  desc: string;
  outcomes: string[];
  color: string;
  primary: boolean;
  pieceLabel: string;
  shape: keyof typeof SHAPES;

  /* Deep-dive content */
  intro: string;
  areasTitle: string;
  areas: { title: string; desc: string }[];
  areaNote: string;
  outcomesTitle: string;
  outcomesDeep: string[];
  outcomesNote: string;
  differentiatorLabel: string;
  differentiatorHeading: string;
  differentiators: string[];
  differentiatorClose: string;
  ctaSubtext: string;
  clarityNote?: { heading: string; items: string[]; close: string };
}

const SERVICE_AREAS: ServiceArea[] = [
  {
    num: "01",
    title: "Sales & Marketing Automation Systems",
    desc: "We design automated systems that manage lead capture, follow-ups, qualification, and sales handoffs — reducing manual effort and improving conversion consistency across the funnel.",
    outcomes: ["Faster response times", "Fewer dropped leads", "More predictable conversions"],
    color: "#2DD4BF",
    primary: true,
    pieceLabel: "AUTO",
    shape: "I_H",
    intro:
      "Most revenue problems aren't caused by lack of leads — they're caused by fragmented systems, manual processes, and poor handoffs between marketing and sales. We design automation systems that ensure every lead is handled consistently, intelligently, and at scale.",
    areasTitle: "Core Areas We Typically Address",
    areas: [
      { title: "Lead Capture & Ingestion", desc: "Ensuring leads from all sources enter your system cleanly, with context intact." },
      { title: "Follow-ups & Response Logic", desc: "Automating timely, consistent responses without sacrificing personalization." },
      { title: "Qualification & Routing", desc: "Using rules and AI-assisted logic to prioritize leads and route them to the right teams." },
      { title: "Sales Handoffs & Lifecycle Management", desc: "Designing workflows that move leads smoothly from marketing to sales to close." },
      { title: "Revenue Visibility & Feedback Loops", desc: "Creating systems that surface what's converting, what's stalling, and why." },
    ],
    areaNote: "These are designed as one connected system, not isolated automations.",
    outcomesTitle: "After Implementation, Teams Typically See",
    outcomesDeep: [
      "Fewer leads falling through the cracks",
      "Faster and more consistent response times",
      "Reduced manual work for sales teams",
      "Clear visibility into pipeline health and bottlenecks",
      "Revenue operations that scale without adding headcount",
    ],
    outcomesNote: "No promises. Just operational shifts.",
    differentiatorLabel: "How This Is Different",
    differentiatorHeading: "We don't install tools and walk away. We:",
    differentiators: [
      "Design automation around your sales reality",
      "Integrate with your existing stack",
      "Build systems meant to evolve as your business grows",
    ],
    differentiatorClose: "This is systems engineering — not task automation.",
    ctaSubtext: "Every engagement starts with a discovery call to understand your revenue workflows.",
  },
  {
    num: "02",
    title: "CRM & Revenue Workflow Engineering",
    desc: "We architect and customize CRM pipelines and revenue workflows that align sales, marketing, and operations — giving teams clarity into how deals move and where bottlenecks exist.",
    outcomes: ["Pipeline visibility", "Clean handoffs", "Operational clarity"],
    color: "#FF5F57",
    primary: true,
    pieceLabel: "FLOW",
    shape: "T",
    intro:
      "Most CRMs fail not because of the tool, but because they were never designed around how revenue actually flows through the business. We re-engineer CRM and revenue workflows to align teams, data, and decision-making around a single, reliable system of record.",
    areasTitle: "Core Areas of Focus",
    areas: [
      { title: "Pipeline Architecture", desc: "Designing stages, rules, and transitions that reflect real sales behavior — not generic templates." },
      { title: "Cross-Team Workflows", desc: "Aligning marketing, sales, and operations so handoffs are clear and accountability is built into the system." },
      { title: "Data Flow & Integrity", desc: "Ensuring clean, structured data across tools so reporting and automation actually work." },
      { title: "Lifecycle & Status Logic", desc: "Defining how leads, opportunities, and accounts evolve over time — without manual guesswork." },
      { title: "Revenue Visibility & Reporting", desc: "Building dashboards and views that show what's moving, what's stuck, and why." },
    ],
    areaNote: "Everything is designed as part of a connected revenue system, not isolated CRM tweaks.",
    outcomesTitle: "Teams Typically Gain",
    outcomesDeep: [
      "A CRM that sales teams actually use",
      "Clear ownership at every stage of the pipeline",
      "Fewer manual updates and workarounds",
      "Reliable reporting instead of conflicting numbers",
      "Confidence in forecasts and pipeline health",
    ],
    outcomesNote: "This is about control and clarity — not complexity.",
    differentiatorLabel: "How We Approach CRM Differently",
    differentiatorHeading: "We don't 'set up' CRMs. We:",
    differentiators: [
      "Start from your revenue motion, not the tool",
      "Design workflows before configuration",
      "Treat CRM as infrastructure, not software",
      "Build for scale, not just current headcount",
    ],
    differentiatorClose: "This mindset is what keeps systems usable long-term.",
    ctaSubtext: "CRM redesigns begin with a discovery call to map revenue workflows.",
  },
  {
    num: "03",
    title: "AI-Powered Automation & Intelligence",
    desc: "We integrate AI into revenue operations to support smarter lead scoring, routing, prioritization, and internal insights — always scoped to practical, real-world use cases.",
    outcomes: ["Better prioritization", "Reduced noise", "Decision support"],
    color: "#FCD34D",
    primary: true,
    pieceLabel: "INTL",
    shape: "L",
    intro:
      "AI is most effective when embedded into well-designed systems. We integrate AI into revenue and operational workflows to support better prioritization, decision-making, and efficiency — always grounded in real business context.",
    areasTitle: "Common Use Areas",
    areas: [
      { title: "Lead Scoring & Prioritization", desc: "Using data signals and AI-assisted models to help teams focus on the right opportunities first." },
      { title: "Intelligent Routing & Assignment", desc: "Supporting smarter lead and task routing based on behavior, context, and historical outcomes." },
      { title: "Signal Detection & Insights", desc: "Identifying patterns across pipelines, conversations, and activity that are hard to spot manually." },
      { title: "Operational Decision Support", desc: "Providing internal teams with summaries, recommendations, and insights that reduce cognitive load." },
    ],
    areaNote: "AI is always integrated into existing workflows — not bolted on as a standalone feature.",
    outcomesTitle: "When AI Is Applied Correctly, Teams Experience",
    outcomesDeep: [
      "Better focus on high-value opportunities",
      "Reduced noise and manual triage",
      "Faster internal decision cycles",
      "More consistent application of rules and logic",
      "Systems that improve as data quality improves",
    ],
    outcomesNote: "These are compounding gains — not instant hacks.",
    differentiatorLabel: "How We Approach AI Differently",
    differentiatorHeading: "Our approach is:",
    differentiators: [
      "System-first, AI-second",
      "Research-informed, not trend-driven",
      "Scoped to real workflows",
      "Designed to evolve over time",
    ],
    differentiatorClose: "AI is a layer — not the foundation.",
    ctaSubtext: "AI integrations are scoped during discovery based on data quality and workflow maturity.",
    clarityNote: {
      heading: "What This Is Not",
      items: [
        "We don't sell generic AI tools",
        "We don't promise autonomous decision-making",
        "We don't replace sales or operations teams",
      ],
      close: "AI is used to augment judgment, not remove it.",
    },
  },
  {
    num: "04",
    title: "Agency Automation Infrastructure",
    desc: "We partner with marketing and growth agencies to build internal automation and white-label systems that improve delivery efficiency, scalability, and client ROI.",
    outcomes: ["Scalable delivery", "Reduced ops load", "Stronger client outcomes"],
    color: "#818CF8",
    primary: true,
    pieceLabel: "AGCY",
    shape: "S",
    intro:
      "Many agencies struggle to scale not because of demand, but because internal systems don't keep up. We work behind the scenes with marketing and growth agencies to design and build automation and internal infrastructure that improves delivery efficiency, consistency, and client ROI.",
    areasTitle: "Typical Engagement Areas",
    areas: [
      { title: "Internal Workflow Automation", desc: "Automating lead intake, onboarding, reporting, and internal handoffs to reduce operational load." },
      { title: "White-Label System Builds", desc: "Designing systems agencies can deploy across clients without rebuilding from scratch each time." },
      { title: "Delivery Infrastructure", desc: "Creating repeatable, scalable backend systems that support campaign execution and reporting." },
      { title: "Integration Across Client Stacks", desc: "Ensuring tools used across marketing, sales, and operations actually work together." },
    ],
    areaNote: "Everything is designed to support agency strategy, not override it.",
    outcomesTitle: "Agencies Typically See",
    outcomesDeep: [
      "Faster client onboarding",
      "More consistent delivery",
      "Reduced manual ops work",
      "Higher margins through efficiency",
      "Stronger client retention due to better systems",
    ],
    outcomesNote: "This positions systems as a profit multiplier.",
    differentiatorLabel: "How This Partnership Works",
    differentiatorHeading: "We operate as:",
    differentiators: [
      "A technical extension of your team",
      "A systems architect, not a campaign executor",
      "A long-term partner, not a one-off vendor",
    ],
    differentiatorClose: "We do not pitch your clients, run ads or campaigns, or interfere with client-facing strategy.",
    ctaSubtext: "Agency engagements are structured to fit your delivery model and client relationships.",
  },
  {
    num: "05",
    title: "Custom Software & Platform Development",
    desc: "When existing tools fall short, we build custom internal software and platforms to support complex workflows, integrations, and long-term system needs.",
    outcomes: ["System flexibility", "Reduced tool sprawl", "Long-term reliability"],
    color: "#F59E0B",
    primary: false,
    pieceLabel: "BLDR",
    shape: "O",
    intro:
      "Custom software is rarely the goal — it's often the mechanism. We build custom software and internal platforms when existing tools can't support the workflows, automation, or scale a system requires.",
    areasTitle: "Typical Scenarios",
    areas: [
      { title: "Complex or Non-Standard Workflows", desc: "When business processes don't fit off-the-shelf tools without heavy compromise." },
      { title: "Internal Revenue or Operations Platforms", desc: "Dashboards, control systems, or tools that support sales, marketing, or operations teams." },
      { title: "Deep Integrations Across Systems", desc: "When multiple tools need to behave like one coherent system." },
      { title: "Long-Term Platform Needs", desc: "When reliability, maintainability, and scale matter more than speed alone." },
    ],
    areaNote: "Software is built only when it strengthens the overall system.",
    outcomesTitle: "This Capability Connects to",
    outcomesDeep: [
      "Revenue automation and CRM systems",
      "AI integrations requiring custom data pipelines",
      "Agency platforms serving multiple clients",
      "Long-term scalability requirements",
    ],
    outcomesNote: "Custom software is always part of a broader system engagement.",
    differentiatorLabel: "How We Approach Software Differently",
    differentiatorHeading: "Our software work is:",
    differentiators: [
      "Architecture-first",
      "Designed for long-term use, not demos",
      "Integrated into automation and workflows",
      "Built with ownership, security, and scale in mind",
    ],
    differentiatorClose: "We do not offer generic website development, isolated app builds, or compete as a low-cost development vendor.",
    ctaSubtext: "Custom software is scoped only after system-level discovery.",
  },
];

/* ══════════════════════════════════════════
   Deep-dive expandable panel
   ══════════════════════════════════════════ */
function DeepDivePanel({
  area,
  open,
}: {
  area: ServiceArea;
  open: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  // Animate open/close
  useEffect(() => {
    const panel = panelRef.current;
    const inner = innerRef.current;
    if (!panel || !inner) return;

    if (open) {
      // Measure full content height and animate to it
      gsap.killTweensOf(panel);
      const targetH = inner.scrollHeight;
      gsap.fromTo(
        panel,
        { height: panel.offsetHeight, opacity: panel.offsetHeight > 0 ? 1 : 0 },
        {
          height: targetH,
          opacity: 1,
          duration: 0.5,
          ease: "power3.out",
          onUpdate: () => ScrollTrigger.update(),
          onComplete: () => {
            panel.style.height = "auto";
            // Document height changed — refresh pinned ScrollTriggers downstream
            ScrollTrigger.refresh();
          },
        }
      );

      // Stagger reveal inner blocks
      const blocks = inner.querySelectorAll("[data-block]");
      gsap.fromTo(
        blocks,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.05,
          delay: 0.1,
          ease: "power3.out",
        }
      );
    } else {
      gsap.killTweensOf(panel);
      gsap.to(panel, {
        height: 0,
        opacity: 0,
        duration: 0.35,
        ease: "power2.in",
        onUpdate: () => ScrollTrigger.update(),
        onComplete: () => {
          ScrollTrigger.refresh();
        },
      });
    }
  }, [open]);

  const color = area.color;
  const pieceShape = SHAPES[area.shape];

  // Rotated bullets cycle 0/90/180/270 → matches the rotating viz language
  const bulletRotation = (i: number) => (i % 4) * 90;

  return (
    <div
      ref={panelRef}
      className="overflow-hidden"
      style={{ height: 0, opacity: 0 }}
    >
      <div
        ref={innerRef}
        className="pt-6 md:pt-8"
        style={{ borderTop: `1px dashed ${color}40`, marginTop: "1.5rem" }}
      >
        {/* Intro */}
        <p
          data-block
          className="text-stone-300 mb-8 md:mb-10 leading-relaxed"
          style={{
            fontSize: "clamp(0.9375rem, 1.3vw, 1.0625rem)",
            maxWidth: "60ch",
          }}
        >
          {area.intro}
        </p>

        {/* Two-column: areas + outcomes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 mb-8 md:mb-10">
          {/* Areas */}
          <div
            data-block
            className="p-6 md:p-7 rounded-sm relative overflow-hidden"
            style={{
              border: `1px solid ${color}25`,
              backgroundColor: colors.surface,
            }}
          >
            <p
              className="font-mono text-[10px] tracking-[0.22em] uppercase mb-5"
              style={{ color }}
            >
              {area.areasTitle}
            </p>
            <ul className="flex flex-col gap-4">
              {area.areas.map((a, i) => (
                <li key={a.title} className="flex items-start gap-3">
                  <TetroBulletRotated
                    shape={pieceShape}
                    color={color}
                    rotate={bulletRotation(i)}
                  />
                  <div>
                    <p className="text-chalk type-small font-medium mb-0.5">
                      {a.title}
                    </p>
                    <p className="text-stone-500 type-small">{a.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-5 type-small text-stone-600 italic text-right">
              {area.areaNote}
            </p>
          </div>

          {/* Outcomes — Results showcase */}
          <div
            data-block
            className="p-7 md:p-8 rounded-sm relative overflow-hidden"
            style={{
              border: `1px solid ${color}50`,
              backgroundColor: `${color}05`,
              boxShadow: `inset 0 0 0 1px ${color}10`,
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 0 8px ${color}`,
                  }}
                />
                <p
                  className="font-mono text-[10px] tracking-[0.28em] uppercase font-bold"
                  style={{ color }}
                >
                  Results
                </p>
              </div>
              <span
                className="font-mono text-[9px] tracking-wider"
                style={{ color: `${color}80` }}
              >
                {String(area.outcomesDeep.length).padStart(2, "0")} OUTCOMES
              </span>
            </div>

            {/* Section title */}
            <p
              className="text-stone-400 mb-5"
              style={{
                fontSize: "clamp(0.875rem, 1.2vw, 1rem)",
                lineHeight: 1.4,
              }}
            >
              {area.outcomesTitle}
            </p>

            {/* Outcome rows — bigger, numbered, divided */}
            <ul className="flex flex-col">
              {area.outcomesDeep.map((o, i) => (
                <li
                  key={i}
                  className="grid grid-cols-[auto_1fr] gap-5 md:gap-6 items-center py-3.5 md:py-4"
                  style={{
                    borderTop:
                      i === 0 ? `1px solid ${color}25` : "none",
                    borderBottom: `1px solid ${color}25`,
                  }}
                >
                  <span
                    className="font-mono font-bold tracking-wider"
                    style={{
                      color,
                      fontSize: "clamp(1.125rem, 1.8vw, 1.5rem)",
                      lineHeight: 1,
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className="font-display text-chalk"
                    style={{
                      fontSize: "clamp(1.0625rem, 1.6vw, 1.375rem)",
                      lineHeight: 1.3,
                      letterSpacing: "-0.005em",
                    }}
                  >
                    {o}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-5 type-small text-stone-600 italic text-right">
              {area.outcomesNote}
            </p>

            {area.clarityNote && (
              <div
                className="mt-6 pt-5"
                style={{ borderTop: `1px solid ${colors.stone[600]}20` }}
              >
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-stone-500 mb-3">
                  {area.clarityNote.heading}
                </p>
                <ul className="flex flex-col gap-2">
                  {area.clarityNote.items.map((item, ii) => (
                    <li
                      key={ii}
                      className="flex items-start gap-2 type-small text-stone-400"
                    >
                      <span className="font-mono text-stone-600 text-xs mt-[2px]">
                        —
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 type-small text-stone-600 italic text-right">
                  {area.clarityNote.close}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Differentiators — Manifesto */}
        <div
          data-block
          className="relative p-7 md:p-9 rounded-sm mb-8 md:mb-10 overflow-hidden"
          style={{
            border: `1px solid ${color}55`,
            backgroundColor: `${color}08`,
            boxShadow: `inset 0 0 0 1px ${color}10, 0 0 32px ${color}10`,
          }}
        >
          {/* Decorative corner brackets */}
          <div
            className="absolute top-0 left-0 w-5 h-5 pointer-events-none"
            style={{ borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}` }}
          />
          <div
            className="absolute top-0 right-0 w-5 h-5 pointer-events-none"
            style={{ borderTop: `2px solid ${color}`, borderRight: `2px solid ${color}` }}
          />
          <div
            className="absolute bottom-0 left-0 w-5 h-5 pointer-events-none"
            style={{ borderBottom: `2px solid ${color}`, borderLeft: `2px solid ${color}` }}
          />
          <div
            className="absolute bottom-0 right-0 w-5 h-5 pointer-events-none"
            style={{ borderBottom: `2px solid ${color}`, borderRight: `2px solid ${color}` }}
          />

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div
                className="w-2 h-2"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 8px ${color}`,
                }}
              />
              <p
                className="font-mono text-[10px] tracking-[0.28em] uppercase font-bold"
                style={{ color }}
              >
                {area.differentiatorLabel}
              </p>
            </div>
            <span
              className="font-mono text-[9px] tracking-wider"
              style={{ color: `${color}80` }}
            >
              MANIFESTO
            </span>
          </div>

          {/* Heading */}
          <p
            className="font-display text-chalk mb-6 md:mb-8"
            style={{
              fontSize: "clamp(1.125rem, 1.7vw, 1.5rem)",
              lineHeight: 1.3,
              letterSpacing: "-0.005em",
            }}
          >
            {area.differentiatorHeading}
          </p>

          {/* Differentiator rows — each one a bold colored statement */}
          <ul className="flex flex-col gap-3 md:gap-4 mb-7 md:mb-8">
            {area.differentiators.map((d, di) => (
              <li
                key={di}
                className="group flex items-center gap-4 md:gap-5 px-4 md:px-5 py-3 md:py-3.5 rounded-sm transition-all duration-300"
                style={{
                  border: `1px solid ${color}30`,
                  backgroundColor: `${color}08`,
                }}
              >
                {/* Big colored bullet */}
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{ minWidth: "44px", height: "2em" }}
                >
                  <Piece
                    shape={pieceShape}
                    color={color}
                    cellSize={9}
                    rotate={bulletRotation(di)}
                  />
                </div>
                {/* Big display text */}
                <span
                  className="font-display text-chalk"
                  style={{
                    fontSize: "clamp(1rem, 1.5vw, 1.25rem)",
                    lineHeight: 1.3,
                    letterSpacing: "-0.005em",
                  }}
                >
                  {d}
                </span>
              </li>
            ))}
          </ul>

          {/* Closing statement — prominent, quote-like */}
          <div
            className="relative pl-5 pr-3 py-3"
            style={{ borderLeft: `3px solid ${color}` }}
          >
            <p
              className="font-display font-medium"
              style={{
                color,
                fontSize: "clamp(1.0625rem, 1.6vw, 1.375rem)",
                lineHeight: 1.35,
                letterSpacing: "-0.005em",
              }}
            >
              {area.differentiatorClose}
            </p>
          </div>
        </div>

        {/* CTA */}
        <div
          data-block
          className="flex flex-col sm:flex-row sm:items-center gap-4"
        >
          <a
            href="/contact"
            className="inline-flex items-center justify-center font-sans font-semibold tracking-tight h-11 px-6 text-sm rounded-lg transition-all duration-300 active:scale-[0.97]"
            style={{
              backgroundColor: color,
              color: colors.void,
              boxShadow: `0 0 20px ${color}30`,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = `0 0 28px ${color}60`;
              (e.currentTarget as HTMLAnchorElement).style.filter = "brightness(1.08)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = `0 0 20px ${color}30`;
              (e.currentTarget as HTMLAnchorElement).style.filter = "none";
            }}
          >
            Discuss This Area
          </a>
          <p className="text-stone-500 type-small">{area.ctaSubtext}</p>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Section
   ══════════════════════════════════════════ */
export function ServicesPageCoreAreas() {
  const sectionRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const transitionRef = useRef<HTMLDivElement>(null);

  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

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

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        gsap.fromTo(
          card,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      if (transitionRef.current) fadeIn(transitionRef.current);
    },
    { scope: sectionRef }
  );

  const words = "Core Service Areas".split(" ");

  return (
    <section
      ref={sectionRef}
      className="relative pt-6 md:pt-8 lg:pt-10 pb-12 md:pb-16 lg:pb-20"
      style={{ borderTop: `1px solid ${colors.stone[600]}18` }}
    >
      <Container>
        {/* Label */}
        <div ref={labelRef} className="mb-6" style={{ opacity: 0 }}>
          <span
            className="font-mono text-xs tracking-[0.28em] uppercase"
            style={{ color: colors.stone[600] }}
          >
            What We Build
          </span>
        </div>

        {/* Headline */}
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
          className="text-stone-400 max-w-3xl mb-16 md:mb-20"
          style={{
            opacity: 0,
            fontSize: "clamp(1rem, 1.6vw, 1.25rem)",
            lineHeight: 1.55,
          }}
        >
          Our work centers around designing and engineering systems that support
          scalable revenue operations. Below are the core areas where we
          typically engage — click <span className="text-chalk">Explore More</span> on any to read its full dive.
        </p>

        {/* Service area rows */}
        <div className="flex flex-col gap-10 md:gap-14 mb-16 md:mb-20">
          {SERVICE_AREAS.map((area, i) => {
            const isOpen = expandedIdx === i;
            return (
              <div
                key={area.num}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="relative rounded-sm transition-all duration-300"
                style={{
                  opacity: 0,
                  borderTop: isOpen
                    ? `1px solid ${area.color}40`
                    : `1px solid ${colors.stone[600]}15`,
                  paddingTop: "2rem",
                }}
              >
                {/* Header row: text left + viz right */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 md:gap-10 lg:gap-14 items-start">
                  {/* LEFT — text */}
                  <div className="flex flex-col gap-5 md:gap-6">
                    {/* Title */}
                    <h3
                      className="font-display text-chalk text-left"
                      style={{
                        fontSize: "clamp(1.5rem, 3vw, 2.25rem)",
                        lineHeight: 1.15,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {area.title}
                    </h3>

                    {/* Description */}
                    <p
                      className="text-stone-400 text-left"
                      style={{
                        fontSize: "clamp(0.9375rem, 1.3vw, 1.0625rem)",
                        lineHeight: 1.55,
                        maxWidth: "44ch",
                      }}
                    >
                      {area.desc}
                    </p>

                    {/* Outcomes */}
                    <div className="mt-2">
                      <p
                        className="font-mono text-[10px] tracking-[0.22em] uppercase mb-3"
                        style={{ color: `${area.color}90` }}
                      >
                        Outcome Focus
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {area.outcomes.map((outcome) => (
                          <span
                            key={outcome}
                            className="font-mono text-[11px] px-2.5 py-1 rounded-sm"
                            style={{
                              color: area.color,
                              border: `1px solid ${area.color}40`,
                              backgroundColor: `${area.color}0c`,
                            }}
                          >
                            {outcome}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Explore button */}
                    <div className="mt-3">
                      <button
                        onClick={() =>
                          setExpandedIdx((cur) => (cur === i ? null : i))
                        }
                        className="group inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.24em] uppercase font-bold px-4 py-2.5 rounded-sm cursor-pointer transition-all duration-300"
                        style={{
                          color: isOpen ? colors.void : area.color,
                          backgroundColor: isOpen
                            ? area.color
                            : `${area.color}10`,
                          border: `1px solid ${area.color}`,
                          boxShadow: isOpen
                            ? `0 0 16px ${area.color}40`
                            : "none",
                        }}
                      >
                        <span className="inline-block">
                          {isOpen ? "Close" : "Explore More"}
                        </span>
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                          className="shrink-0 transition-transform duration-300"
                          style={{
                            transform: isOpen ? "rotate(90deg)" : "rotate(0)",
                          }}
                          aria-hidden="true"
                        >
                          <path
                            d="M5 3l4 4-4 4"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* RIGHT — viz */}
                  <div className="w-full max-w-[360px] mx-auto lg:mx-0 lg:ml-auto">
                    <div className="relative aspect-square w-full flex items-center justify-center">
                      <VizRotate
                        color={area.color}
                        shapeKey={area.shape}
                        startDelay={i * 0.35}
                      />
                    </div>
                  </div>
                </div>

                {/* Deep dive dropdown */}
                <DeepDivePanel area={area} open={isOpen} />
              </div>
            );
          })}
        </div>

        {/* Transition line */}
        <div ref={transitionRef} style={{ opacity: 0 }}>
          <div
            className="h-px mb-6"
            style={{ backgroundColor: `${colors.stone[600]}20` }}
          />
          <p className="text-stone-600 type-small font-mono">
            Each of these service areas is approached as part of a broader
            system — not as isolated tasks or one-off builds.
          </p>
        </div>
      </Container>
    </section>
  );
}
