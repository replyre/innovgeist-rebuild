"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { Container } from "@/components/ui/Container";
import { colors } from "@/lib/theme";
import { CASE_STUDY_LIST, type CaseStudyListItem } from "@/lib/case-studies";
import { PieceBadge } from "@/components/shared/PieceBadge";

export function CaseStudiesGrid() {
  const sectionRef = useRef<HTMLElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const fadeUp = (el: HTMLElement | null, delay = 0) => {
        if (!el) return;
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
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      };

      fadeUp(tagRef.current);
      fadeUp(introRef.current, 0.06);

      rowRefs.current.forEach((row) => {
        if (!row) return;
        gsap.fromTo(
          row,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: row,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );

        const chars = row.querySelectorAll<HTMLElement>(".split-char");
        if (chars.length > 0) {
          gsap.fromTo(
            chars,
            { y: "110%", opacity: 0 },
            {
              y: "0%",
              opacity: 1,
              stagger: 0.012,
              duration: 0.55,
              ease: "power3.out",
              scrollTrigger: {
                trigger: row,
                start: "top 82%",
                toggleActions: "play none none none",
              },
            }
          );
        }
      });

      fadeUp(ctaRef.current, 0.1);
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative pt-12 md:pt-16 pb-24 md:pb-32"
    >
      <Container>
        {/* Section tag + intro */}
        <div className="mb-14 md:mb-20 max-w-2xl">
          <div ref={tagRef} className="mb-4" style={{ opacity: 0 }}>
            <span
              className="font-mono text-xs tracking-[0.3em] uppercase"
              style={{ color: colors.stone[600] }}
            >
              ▸ Selected Engagements
            </span>
          </div>
          <p
            ref={introRef}
            className="font-display text-stone-200 leading-snug"
            style={{
              fontSize: "clamp(1.05rem, 1.6vw, 1.35rem)",
              opacity: 0,
            }}
          >
            Four engagements, four different systems. Each one built the same
            way — diagnose the operational truth first, then design something
            that holds under real-world load.
          </p>
        </div>

        {/* Zig-zag list */}
        <div className="flex flex-col gap-y-20 md:gap-y-28">
          {CASE_STUDY_LIST.map((cs, i) => (
            <CaseRow
              key={cs.slug}
              cs={cs}
              index={i}
              total={CASE_STUDY_LIST.length}
              reverse={i % 2 === 1}
              registerRef={(el) => {
                rowRefs.current[i] = el;
              }}
            />
          ))}
        </div>

        {/* Footer CTA — trimmed of bridge copy */}
        <div
          ref={ctaRef}
          className="mt-24 md:mt-32 pt-10 md:pt-12"
          style={{
            opacity: 0,
            borderTop: `1px solid ${colors.stone[600]}20`,
          }}
        >
          <p className="text-stone-400 type-small mb-3">
            Interested in discussing a similar system?
          </p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 font-mono text-sm transition-colors duration-300 hover:opacity-80"
            style={{ color: colors.accent }}
          >
            Discuss Automation
            <svg width={14} height={14} viewBox="0 0 12 12" fill="none">
              <path
                d="M3 6h7m0 0L7 3m3 3L7 9"
                stroke="currentColor"
                strokeWidth={1.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </Container>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────────── */

function CaseRow({
  cs,
  index,
  total,
  reverse,
  registerRef,
}: {
  cs: CaseStudyListItem;
  index: number;
  total: number;
  reverse: boolean;
  registerRef: (el: HTMLElement | null) => void;
}) {
  const counter = `${cs.stage} / ${String(total).padStart(2, "0")}`;

  return (
    <article
      ref={registerRef}
      className={`grid gap-10 lg:gap-16 lg:items-stretch ${
        reverse
          ? "lg:grid-cols-[1fr_1.05fr] lg:[&>*:first-child]:order-2"
          : "lg:grid-cols-[1.05fr_1fr]"
      }`}
      style={{ opacity: 0 }}
    >
      {/* ── IMAGE + QUICK FACTS column ── */}
      <div className="flex flex-col h-full">
        {/* Image panel — flex-1 so it stretches to match the story column */}
        <div
          className="relative flex-1 min-h-[360px] sm:min-h-[420px] lg:min-h-0 aspect-[4/5] sm:aspect-[5/4] lg:aspect-auto rounded-sm overflow-hidden"
          style={{ backgroundColor: cs.imageBg }}
        >
          {/* Subtle grid texture matching the rest of the site */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(0,0,0,0.06) 1px, transparent 1px)
              `,
              backgroundSize: "48px 48px",
              mixBlendMode: "multiply",
            }}
          />

          {/* Centered client image */}
          <div className="absolute inset-0 flex items-center justify-center p-10">
            <div className="relative w-[60%] h-[60%]">
              <Image
                src={cs.image}
                alt={`${cs.client} logo`}
                fill
                sizes="(min-width: 1024px) 30vw, 80vw"
                className="object-contain"
              />
            </div>
          </div>

          {/* Top-right tetromino glyph in a chip */}
          <div
            className="absolute top-4 right-4 flex items-center gap-2 px-2.5 py-1.5 rounded-sm"
            style={{ backgroundColor: "rgba(12,10,9,0.55)" }}
          >
            <PieceBadge shape={cs.piece} color={colors.chalk} cell={7} />
            <span
              className="font-mono text-[9px] tracking-[0.24em] uppercase font-bold"
              style={{ color: colors.chalk }}
            >
              {cs.piece}-Block
            </span>
          </div>

          {/* Bottom-left stage chip */}
          <div
            className="absolute bottom-4 left-4 px-2.5 py-1 rounded-sm"
            style={{ backgroundColor: "rgba(12,10,9,0.7)" }}
          >
            <span
              className="font-mono text-[10px] tracking-[0.28em] uppercase font-bold"
              style={{ color: colors.chalk }}
            >
              {counter}
            </span>
          </div>
        </div>

        {/* Quick facts — stacked label / value rows under the image */}
        <dl
          className="mt-6 flex flex-col gap-y-3 pt-5"
          style={{ borderTop: `1px solid ${colors.stone[600]}20` }}
        >
          <Fact label="Industry" value={cs.industry} />
          <Fact label="Engagement" value={cs.engagement} />
          <Fact
            label={cs.result.label}
            value={cs.result.value}
            valueColor={cs.color}
            emphasis
          />
          <Fact
            label="Status"
            value={cs.available ? "Live in Production" : "In Documentation"}
          />
        </dl>
      </div>

      {/* ── STORY column ── */}
      <div className="flex flex-col h-full">
        <div className="mb-3 flex items-center gap-3">
          <span
            className="font-mono text-[10px] tracking-[0.3em] uppercase"
            style={{ color: cs.color }}
          >
            ▸ Case {counter}
          </span>
          <span
            className="h-px flex-1"
            style={{ backgroundColor: `${cs.color}40` }}
          />
        </div>

        <p
          className="font-mono text-xs tracking-[0.22em] uppercase mb-5"
          style={{ color: colors.stone[400] }}
        >
          {cs.client}
        </p>

        <h2
          className="font-display text-chalk mb-5 flex flex-wrap"
          style={{
            fontSize: "clamp(1.5rem, 2.4vw, 2.1rem)",
            lineHeight: 1.15,
            letterSpacing: "-0.01em",
          }}
        >
          {cs.title.split(" ").map((word, wi) => (
            <span
              key={`${index}-${wi}`}
              className="inline-block overflow-hidden mr-[0.28em]"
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

        {/* Italic lead — sets up the story */}
        <p
          className="font-display italic mb-7 max-w-prose"
          style={{
            color: colors.stone[200],
            fontSize: "clamp(0.98rem, 1.35vw, 1.1rem)",
            lineHeight: 1.55,
          }}
        >
          {cs.summary}
        </p>

        {/* Three-beat story */}
        <div className="flex flex-col gap-7 mb-10 max-w-prose">
          <StoryBeat label="Context" body={cs.story.context} />
          <StoryBeat label="Approach" body={cs.story.approach} />
          <StoryBeat
            label="Outcome"
            body={cs.story.outcome}
            color={cs.color}
            emphasis
          />
        </div>

        {/* Footer row */}
        <div
          className="mt-auto pt-5 flex items-center justify-between gap-4"
          style={{ borderTop: `1px solid ${colors.stone[600]}25` }}
        >
          {cs.available ? (
            <a
              href={`/case-studies/${cs.slug}`}
              className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase transition-transform duration-300 hover:translate-x-0.5"
              style={{ color: cs.color }}
            >
              Read Full Case
              <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
                <path
                  d="M3 6h7m0 0L7 3m3 3L7 9"
                  stroke="currentColor"
                  strokeWidth={1.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          ) : (
            <span
              className="font-mono text-[10px] tracking-[0.24em] uppercase"
              style={{ color: colors.stone[600] }}
            >
              Case in Documentation
            </span>
          )}

          <PieceBadge shape={cs.piece} color={cs.color} cell={8} />
        </div>
      </div>
    </article>
  );
}

/* ──────────────────────────────────────────────────────────────────────── */

function Fact({
  label,
  value,
  valueColor,
  emphasis = false,
}: {
  label: string;
  value: string;
  valueColor?: string;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt
        className="font-mono text-[10px] tracking-[0.24em] uppercase"
        style={{ color: colors.stone[600] }}
      >
        {label}
      </dt>
      <dd
        className={`font-mono text-right ${
          emphasis ? "text-sm tracking-[0.04em] font-bold" : "text-xs"
        }`}
        style={{ color: valueColor ?? colors.stone[200] }}
      >
        {value}
      </dd>
    </div>
  );
}

function StoryBeat({
  label,
  body,
  color,
  emphasis = false,
}: {
  label: string;
  body: string;
  color?: string;
  emphasis?: boolean;
}) {
  return (
    <div className="flex gap-5">
      {/* Left rail label */}
      <div className="shrink-0 w-[88px] pt-[3px]">
        <div className="flex items-center gap-2">
          <span
            className="h-[1px] w-3 shrink-0"
            style={{ backgroundColor: color ?? colors.stone[600] }}
          />
          <span
            className="font-mono text-[10px] tracking-[0.28em] uppercase font-bold"
            style={{ color: color ?? colors.stone[400] }}
          >
            {label}
          </span>
        </div>
      </div>
      {/* Body */}
      <p
        className="type-body leading-relaxed flex-1"
        style={{
          color: emphasis ? colors.stone[100] : colors.stone[200],
        }}
      >
        {body}
      </p>
    </div>
  );
}

