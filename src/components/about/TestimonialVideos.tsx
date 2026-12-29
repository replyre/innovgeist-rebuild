"use client";

import { useRef, useState } from "react";

export type TestimonialVideo = { src: string; poster: string; name: string; role: string; durationSec: number };

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function TestimonialVideos({ items }: { items: TestimonialVideo[] }) {
  const [playing, setPlaying] = useState<string | null>(null);
  const refs = useRef<Record<string, HTMLVideoElement | null>>({});

  const start = (src: string) => {
    for (const [k, v] of Object.entries(refs.current)) if (k !== src) v?.pause();
    setPlaying(src);
    requestAnimationFrame(() => refs.current[src]?.play().catch(() => {}));
  };

  return (
    <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:max-w-[840px] md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
      {items.map((t) => {
        const on = playing === t.src;
        return (
          <li key={t.src} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-auto">
            <figure className="overflow-hidden rounded-l bg-surface shadow-edge">
              <div className="relative aspect-[9/16] bg-n-900">
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <video
                  ref={(el) => {
                    refs.current[t.src] = el;
                  }}
                  src={on ? t.src : undefined}
                  poster={t.poster}
                  controls={on}
                  playsInline
                  preload="none"
                  onPlay={() => playing !== t.src && start(t.src)}
                  aria-label={`Video testimonial from ${t.name}`}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {!on ? (
                  <button
                    type="button"
                    onClick={() => start(t.src)}
                    aria-label={`Play video testimonial from ${t.name}, ${mmss(t.durationSec)}`}
                    className="group absolute inset-0 grid place-items-center bg-[linear-gradient(to_top,oklch(0.18_0.02_228/0.55),transparent_45%)]"
                  >
                    <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 shadow-lift transition-transform group-hover:scale-105">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="ms-1 text-n-900">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                    <span className="absolute end-3 bottom-3 rounded-full bg-black/55 px-2.5 py-1 text-[12.5px] text-white mono">{mmss(t.durationSec)}</span>
                  </button>
                ) : null}
              </div>
              <figcaption className="p-4">
                <p className="text-body font-[600]">{t.name}</p>
                <p className="text-small text-text-3">{t.role}</p>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ul>
  );
}
