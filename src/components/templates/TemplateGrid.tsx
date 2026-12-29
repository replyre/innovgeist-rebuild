"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";

type Item = { href: string; title: string; text?: string; kicker?: string; platform: "apps-script" | "n8n" };

const FILTERS = [
  { value: "all", label: "All" },
  { value: "apps-script", label: "Google Apps Script" },
  { value: "n8n", label: "n8n" },
] as const;

export function TemplateGrid({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");
  const shown = filter === "all" ? items : items.filter((i) => i.platform === filter);
  return (
    <>
      <div role="group" aria-label="Filter templates" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = f.value === "all" ? items.length : items.filter((i) => i.platform === f.value).length;
          if (!count) return null;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "rounded-full px-4 py-2 text-small font-[560] transition-colors",
                filter === f.value ? "bg-n-900 text-white" : "bg-surface text-text-2 shadow-edge hover:text-text",
              )}
            >
              {f.label} <span className="ml-1 opacity-60 mono">{count}</span>
            </button>
          );
        })}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((it) => (
          <li key={it.href}>
            <Link href={it.href} className="group flex h-full flex-col rounded-l bg-surface p-[22px] shadow-edge transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-edge-hover">
              <p className="flex items-center gap-2 text-label uppercase text-text-3 mono">
                <span className={cn("h-2 w-2 rounded-full", it.platform === "n8n" ? "bg-[#EA4B71]" : "bg-[#34A853]")} aria-hidden="true" />
                {it.kicker}
              </p>
              <h3 className="mt-2.5 text-h4 font-[600] [font-stretch:92%]">{it.title}</h3>
              {it.text ? <p className="mt-1.5 line-clamp-3 text-[15px] text-text-2">{it.text}</p> : null}
              <span className="mt-auto pt-4 text-[14px] font-[560] text-accent-text">Get it free →</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
