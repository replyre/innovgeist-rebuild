"use client";

import { useRef } from "react";
import { useGSAP, ScrollTrigger } from "@/lib/gsap";
import { TetrisRailBoard } from "./TetrisRailBoard";

/**
 * TetrisRail — generic sticky side-rail that hosts a scroll-driven Tetris
 * board. Designed to sit alongside any long-form reading page (privacy,
 * terms, case studies, etc.).
 *
 * The wrapper is sticky so the board stays in view while the user reads the
 * adjacent content. The game inside is 100% scroll-driven via a single
 * ScrollTrigger that maps the rail's vertical range to progress 0→1.
 *
 * Place it as a direct child of a CSS grid where the other column is the
 * long content. The rail will stretch to match the content height, and the
 * progress mapping will track scrolling through that exact range.
 *
 * Hidden below `lg` by default.
 */
export function TetrisRail() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);

  useGSAP(
    () => {
      if (!containerRef.current) return;

      const trigger = ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });

      return () => {
        trigger.kill();
      };
    },
    { scope: containerRef }
  );

  return (
    <aside
      ref={containerRef}
      className="hidden lg:block relative"
      aria-hidden="true"
    >
      <div
        className="sticky top-24"
        style={{ height: "calc(100vh - 100px)" }}
      >
        <div className="relative w-full h-full">
          <TetrisRailBoard progressRef={progressRef} />
        </div>
      </div>
    </aside>
  );
}
