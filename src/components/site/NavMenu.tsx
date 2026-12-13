"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight } from "@/components/icons";
import { localePath, type Locale } from "@/i18n/config";
import type { NavGroup } from "@/site/nav";

export function NavMenu({ label, groups, hub, lang }: { label: string; groups: NavGroup[]; hub?: string; lang: Locale }) {
  const lp = (p: string) => localePath(lang, p);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 py-1.5 text-text-2 transition-colors hover:text-text aria-expanded:text-text"
      >
        {label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={open ? "rotate-180 transition-transform" : "transition-transform"}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div
        id={id}
        hidden={!open}
        className="absolute top-full left-1/2 mt-3 w-max max-w-[min(680px,90vw)] -translate-x-1/2 rounded-l bg-surface p-5 shadow-lift"
      >
        <div className="flex gap-8">
          {groups.map((g) => (
            <div key={g.title} className="min-w-[160px]">
              <p className="mb-2.5 text-label uppercase text-text-3 mono">{g.title}</p>
              <ul className="grid gap-1.5">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={lp(l.href)} onClick={() => setOpen(false)} className="text-small text-text-2 hover:text-text">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {hub ? (
          <Link href={lp(hub)} onClick={() => setOpen(false)} className="group mt-4 flex items-center gap-1.5 border-t border-line pt-3 text-small font-[560] text-accent-text">
            See everything we automate <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
