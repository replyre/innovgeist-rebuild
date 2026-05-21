"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { Container } from "@/components/ui/Container";
import { colors } from "@/lib/theme";
import { PieceBadge, type PieceShape } from "@/components/shared/PieceBadge";

/* ─── Case study data ─── */

interface CaseStudyCard {
  stage: string;
  client: string;
  logo: string;
  logoBg: string;
  tag: string;
  resultLabel: string;
  resultValue: string;
  story: string;
  color: string;
  piece: PieceShape;
  href: string;
}

const CASES: CaseStudyCard[] = [
  {
    stage: "01",
    client: "Kull",
    logo: "/images/clients/Kull.png",
    logoBg: "#FF5F57",
    tag: "Cloud Consolidation",
    resultLabel: "Cloud Billing",
    resultValue: "↓ 40%",
    story:
      "Fragmented stack across multiple vendors — separate frontend host, separate backend, media on Cloudinary. We consolidated everything into a single AWS architecture.",
    color: "#FF5F57",
    piece: "L",
    href: "/case-studies",
  },
  {
    stage: "02",
    client: "Juhi Choksi",
    logo: "/images/clients/client-1.png",
    logoBg: "#F59E0B",
    tag: "Brand → Online",
    resultLabel: "Offline → Online",
    resultValue: "Live",
    story:
      "A consumer brand with no digital presence and no path to one. We designed and shipped the storefront end-to-end so the business could start selling online.",
    color: colors.ember,
    piece: "T",
    href: "/case-studies",
  },
  {
    stage: "03",
    client: "EntryBridge",
    logo: "/images/clients/EntryBridge.png",
    logoBg: "#2DD4BF",
    tag: "Lead Intelligence",
    resultLabel: "Research Time",
    resultValue: "Hours → Mins",
    story:
      "Scraped Urban Toronto listings and built an analysis layer that ranks high-priority opportunities — turning manual lead research into a sorted, actionable queue.",
    color: colors.accentMuted,
    piece: "S",
    href: "/case-studies",
  },
  {
    stage: "04",
    client: "GradeGuru",
    logo: "/images/clients/GradeGuru11.png",
    logoBg: "#28C840",
    tag: "Operational Platform",
    resultLabel: "Academic Ops",
    resultValue: "Unified",
    story:
      "Built a custom internal platform for an education-focused startup — replacing scattered tools with one system that supports academic workflows, data consistency, and long-term scale.",
    color: "#28C840",
    piece: "O",
    href: "/case-studies",
  },
];

export function ServicesPageCaseStudies() {
  const sectionRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<HTMLParagraphElement>(null);

  const [active, setActive] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  /* Scroll the carousel so the card at `idx` aligns to the left edge.
   * Sets scrollLeft directly (rather than scrollIntoView) so we don't
   * accidentally scroll the surrounding page. */
  const scrollTo = useCallback((idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll<HTMLElement>("[data-card]");
    const target = cards[idx];
    if (!target) return;
    track.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
  }, []);

  /* Track the leftmost card + arrow availability from scroll position.
   * Works correctly whether 1, 2, or 3 cards are visible at once. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(
      track.querySelectorAll<HTMLElement>("[data-card]")
    );
    if (cards.length === 0) return;

    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const scrollLeft = track.scrollLeft;
        const maxScroll = track.scrollWidth - track.clientWidth;
        let bestIdx = 0;
        let bestDist = Infinity;
        cards.forEach((c, i) => {
          const dist = Math.abs(c.offsetLeft - scrollLeft);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        });
        setActive(bestIdx);
        setCanPrev(scrollLeft > 4);
        setCanNext(scrollLeft < maxScroll - 4);
      });
    };

    update();
    track.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(track);
    return () => {
      track.removeEventListener("scroll", update);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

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
            stagger: 0.012,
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

      if (trackRef.current) {
        const cards = trackRef.current.querySelectorAll<HTMLElement>("[data-card]");
        gsap.fromTo(
          cards,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: trackRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (bridgeRef.current) fadeIn(bridgeRef.current);
    },
    { scope: sectionRef }
  );

  const words = "Systems Built for Real-World Operations".split(" ");

  return (
    <section
      ref={sectionRef}
      className="relative pt-10 md:pt-12 lg:pt-14 pb-20 md:pb-28 lg:pb-32"
      style={{ borderTop: `1px solid ${colors.stone[600]}18` }}
    >
      <Container>
        {/* Label */}
        <div ref={labelRef} className="mb-5" style={{ opacity: 0 }}>
          <span
            className="font-mono text-xs tracking-[0.28em] uppercase"
            style={{ color: colors.stone[600] }}
          >
            Case Studies
          </span>
        </div>

        {/* Headline */}
        <div ref={headlineRef} className="mb-5">
          <h2 className="flex flex-wrap font-display type-heading text-chalk">
            {words.map((word, wi) => (
              <span
                key={wi}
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
        </div>

        {/* Intro */}
        <p
          ref={introRef}
          className="text-stone-400 type-body max-w-2xl mb-10 md:mb-12 leading-relaxed"
          style={{ opacity: 0 }}
        >
          Three engagements. Three different problems. The same approach: design
          the system, ship it, measure what changed.
        </p>

        {/* ── Carousel arrow controls ── */}
        <div className="flex items-center justify-end mb-6 md:mb-8 gap-4">
          {/* Arrows */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous case study"
              onClick={() => scrollTo(Math.max(0, active - 1))}
              disabled={!canPrev}
              className="w-10 h-10 flex items-center justify-center rounded-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                border: `1px solid ${colors.stone[600]}40`,
                color: colors.chalk,
                backgroundColor: colors.surface,
              }}
            >
              <svg width={14} height={14} viewBox="0 0 12 12" fill="none">
                <path
                  d="M9 6H2m0 0l3-3M2 6l3 3"
                  stroke="currentColor"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Next case study"
              onClick={() => scrollTo(Math.min(CASES.length - 1, active + 1))}
              disabled={!canNext}
              className="w-10 h-10 flex items-center justify-center rounded-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                border: `1px solid ${colors.stone[600]}40`,
                color: colors.chalk,
                backgroundColor: colors.surface,
              }}
            >
              <svg width={14} height={14} viewBox="0 0 12 12" fill="none">
                <path
                  d="M3 6h7m0 0L7 3m3 3L7 9"
                  stroke="currentColor"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* ── Carousel track ──
             Fits 1 card on mobile (with peek), 2 on sm, 3 on lg+.
             Each card's basis = (track width − N gaps) / visible-count. */}
        <div
          ref={trackRef}
          className="relative flex gap-5 md:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 [&::-webkit-scrollbar]:hidden"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {CASES.map((c) => (
            <article
              key={c.stage}
              data-card
              className="snap-start shrink-0 basis-[85%] sm:basis-[calc((100%-1.25rem)/2)] md:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)] flex flex-col rounded-sm overflow-hidden relative group"
              style={{
                opacity: 0,
                border: `1px solid ${c.color}30`,
                backgroundColor: colors.surface,
              }}
            >
              {/* Top color rail */}
              <div
                className="h-[3px] w-full"
                style={{ backgroundColor: c.color }}
              />

              {/* ── HEADER STRIP ── stage + client + tetris badge */}
              <div
                className="flex items-center justify-between px-6 py-4"
                style={{ borderBottom: `1px solid ${colors.stone[600]}20` }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="font-mono text-[10px] tracking-[0.22em] uppercase font-bold"
                    style={{ color: c.color }}
                  >
                    Client {c.stage}
                  </span>
                  <span
                    className="font-mono text-[10px] tracking-[0.16em] uppercase"
                    style={{ color: colors.stone[400] }}
                  >
                    · {c.client}
                  </span>
                </div>
                <PieceBadge shape={c.piece} color={c.color} cell={8} />
              </div>

              {/* ── LOGO BAND ── */}
              <div
                className="relative h-[150px] md:h-[170px] flex items-center justify-center overflow-hidden"
                style={{ backgroundColor: c.logoBg }}
              >
                <div className="relative w-[60%] h-[60%]">
                  <Image
                    src={c.logo}
                    alt={c.client}
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
                {/* Tetris corner accents on logo band */}
                <div
                  className="absolute top-0 left-0 w-2.5 h-2.5"
                  style={{ backgroundColor: colors.void }}
                />
                <div
                  className="absolute bottom-0 right-0 w-2.5 h-2.5"
                  style={{ backgroundColor: colors.void }}
                />
              </div>

              {/* ── BODY ── */}
              <div className="p-6 md:p-7 flex flex-col gap-5 flex-1">
                {/* Tag */}
                <span
                  className="self-start font-mono text-[10px] tracking-[0.2em] uppercase px-2.5 py-1 rounded-sm"
                  style={{
                    color: c.color,
                    border: `1px solid ${c.color}40`,
                    backgroundColor: `${c.color}08`,
                  }}
                >
                  {c.tag}
                </span>

                {/* Big editorial result */}
                <div>
                  <p
                    className="font-mono text-[10px] tracking-[0.22em] uppercase mb-1.5"
                    style={{ color: colors.stone[400] }}
                  >
                    {c.resultLabel}
                  </p>
                  <p
                    className="font-display leading-[0.95] tracking-tight"
                    style={{
                      color: c.color,
                      fontSize: "clamp(2.4rem, 5vw, 3.4rem)",
                    }}
                  >
                    {c.resultValue}
                  </p>
                </div>

                {/* Story */}
                <p className="text-stone-300 type-small leading-relaxed">
                  {c.story}
                </p>

                {/* Footer link */}
                <div
                  className="mt-auto pt-4"
                  style={{ borderTop: `1px solid ${colors.stone[600]}25` }}
                >
                  <a
                    href={c.href}
                    className="inline-flex items-center gap-2 font-mono text-xs tracking-wider transition-all duration-300"
                    style={{ color: c.color }}
                  >
                    Read full case
                    <svg
                      width={12}
                      height={12}
                      viewBox="0 0 12 12"
                      fill="none"
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    >
                      <path
                        d="M3 6h7m0 0L7 3m3 3L7 9"
                        stroke="currentColor"
                        strokeWidth={1.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* ── Tetris-style dot indicators ── */}
        <div className="flex items-center gap-2 mt-6 md:mt-8">
          {CASES.map((c, i) => (
            <button
              key={c.stage}
              type="button"
              aria-label={`Go to case ${c.stage}`}
              onClick={() => scrollTo(i)}
              className="transition-all duration-300"
              style={{
                width: active === i ? 28 : 10,
                height: 10,
                backgroundColor:
                  active === i ? c.color : `${colors.stone[600]}50`,
                boxShadow:
                  active === i
                    ? `inset 1px 1px 0 rgba(255,255,255,0.3), inset -1px -1px 0 rgba(0,0,0,0.25)`
                    : undefined,
              }}
            />
          ))}
        </div>

        {/* Bridge line */}
        <p
          ref={bridgeRef}
          className="text-stone-600 type-small font-mono mt-12 md:mt-16"
          style={{ opacity: 0 }}
        >
          Each engagement is different. The approach is the same: design systems
          teams can rely on in day-to-day operations.
        </p>
      </Container>
    </section>
  );
}
