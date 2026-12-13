"use client";

import { useState } from "react";

export function VideoEmbed({ id, title, transcript, duration }: { id: string; title: string; transcript: string; duration: number }) {
  const [play, setPlay] = useState(false);
  const mins = `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, "0")}`;
  return (
    <figure className="not-prose my-8">
      <div className="relative aspect-video overflow-hidden rounded-l bg-n-900 shadow-edge">
        {play ? (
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
