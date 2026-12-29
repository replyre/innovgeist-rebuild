"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";

type Item = { name: string; role: string };

export function LogoCollage({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(Math.floor(window.scrollY / 220) % items.length));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items.length]);

  const current = items[active];
  if (!current) return null;
  return (
    <div>
      <ul className="sr-only">
        {items.map((it) => (
          <li key={it.name}>
            {it.name}: {it.role}
          </li>
        ))}
      </ul>
      <div aria-hidden="true">
        <div className="relative grid aspect-[4/3] place-items-center rounded-xl bg-surface shadow-edge">
          {items.map((it, i) => (
            <span key={it.name} className={cn("absolute transition-[opacity,scale] duration-500", i === active ? "scale-100 opacity-100" : "scale-90 opacity-0")}>
              <BrandLogo name={it.name} size={72} />
            </span>
          ))}
        </div>
        <p className="mt-3.5 text-[17px] font-[600]">{current.name}</p>
        <p className="text-small text-text-3">{current.role}</p>
        <div className="mt-3 flex gap-1.5">
          {items.map((it, i) => (
            <span key={it.name} className={cn("h-1.5 rounded-full transition-[width,background-color] duration-500", i === active ? "w-5 bg-accent" : "w-1.5 bg-line-strong")} />
          ))}
        </div>
      </div>
    </div>
  );
}
