"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export function AreaTabs({ areas }: { areas: { id: string; label: string; count: number }[] }) {
  const [active, setActive] = useState(areas[0]?.id);
  useEffect(() => {
    const els = areas.map((a) => document.getElementById(a.id)).filter((x): x is HTMLElement => Boolean(x));
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= 180) current = el.id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [areas]);
  return (
    <nav aria-label="Areas" className="sticky top-16 z-20 -mx-5 mb-8 border-b border-line bg-bg/90 px-5 backdrop-blur sm:-mx-8 sm:px-8 xl:-mx-12 xl:px-12">
      <ul className="flex gap-1 overflow-x-auto py-2.5 [scrollbar-width:none]">
        {areas.map((a) => (
          <li key={a.id} className="shrink-0">
            <a
              href={`#${a.id}`}
              aria-current={active === a.id ? "true" : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-small font-[560] transition-colors",
                active === a.id ? "bg-n-900 text-white" : "text-text-2 hover:bg-surface-2 hover:text-text",
              )}
            >
              {a.label}
              <span className={cn("text-[12px] mono", active === a.id ? "text-white/60" : "text-text-3")}>{a.count}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
