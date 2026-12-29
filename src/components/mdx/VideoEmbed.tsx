"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const RM = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(RM);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

type Video = { youtubeId?: string; src?: string; poster?: string; srcMobile?: string; posterMobile?: string; title: string; durationSec: number; transcript: string };

const WIDE = "(min-width: 640px)";

function Clip({ src, poster, srcMobile, posterMobile, title }: { src: string; poster?: string; srcMobile?: string; posterMobile?: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(RM).matches, () => false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wide = window.matchMedia(WIDE);
    const pick = () => {
      const want = srcMobile && !wide.matches ? srcMobile : src;
      if (el.getAttribute("src") !== want) el.setAttribute("src", want);
    };
    pick();
    wide.addEventListener("change", pick);
    if (reduced) {
      el.pause();
      return () => wide.removeEventListener("change", pick);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (el.preload !== "auto") el.preload = "auto";
          el.play().catch(() => {});
        } else el.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      wide.removeEventListener("change", pick);
    };
  }, [reduced, src, srcMobile]);

  return (
    <>
      <picture>
        {posterMobile ? <source media="(max-width: 639.98px)" srcSet={posterMobile} /> : null}
        <img src={poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <video ref={ref} muted loop playsInline preload="none" controls={reduced} aria-label={title} className="absolute inset-0 h-full w-full object-cover" />
    </>
  );
}

export function VideoEmbed({ video }: { video: Video }) {
  const [play, setPlay] = useState(false);
  const { youtubeId: id, src, poster, title, transcript, durationSec: duration } = video;
  const mins = `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, "0")}`;
  return (
    <figure className="not-prose my-8">
      <div className={`relative overflow-hidden rounded-l shadow-edge ${video.srcMobile ? "aspect-[4/5] sm:aspect-video" : "aspect-video"} ${src ? "border border-line bg-surface" : "bg-n-900"}`}>
        {src ? (
          <Clip src={src} poster={poster} srcMobile={video.srcMobile} posterMobile={video.posterMobile} title={title} />
        ) : play ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 grid place-items-center" aria-label={`Play video: ${title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-90" />
            <span className="relative grid h-16 w-16 place-items-center rounded-full bg-white/95 shadow-lift transition-transform group-hover:scale-105">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="ms-1 text-n-900">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-small text-text-3">
        <span>
          {title} · <span className="mono">{mins}</span>
        </span>
      </figcaption>
      <details className="mt-2 text-small">
        <summary className="cursor-pointer text-accent-text">Read the transcript</summary>
        <p className="mt-3 whitespace-pre-line text-text-2">{transcript}</p>
      </details>
    </figure>
  );
}
