"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type FilterItem = { key: string; tags: string[]; group?: string; node: ReactNode };
export type FilterOption = { value: string; label: string };

const PAGE = 12;

export function FilterGrid({ items, filters, label }: { items: FilterItem[]; filters: FilterOption[]; label: string }) {
  const [filter, setFilter] = useState("all");
  const [all, setAll] = useState(false);
  const shown = filter === "all" ? items : items.filter((i) => i.tags.includes(filter));
  const groups = filter === "all" && items.every((i) => i.group) ? Array.from(new Set(items.map((i) => i.group as string))) : null;
  const grid = (list: FilterItem[]) => (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((i) => (
        <li key={i.key}>{i.node}</li>
      ))}
    </ul>
  );
  return (
    <>
      <div role="group" aria-label={label} className="mb-7 flex flex-wrap gap-2">
        {[{ value: "all", label: "All" }, ...filters].map((f) => {
          const count = f.value === "all" ? items.length : items.filter((i) => i.tags.includes(f.value)).length;
          if (!count) return null;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => {
                setFilter(f.value);
                setAll(false);
              }}
              className={cn("rounded-full px-4 py-2 text-small font-[560] transition-colors", filter === f.value ? "bg-n-900 text-white" : "bg-surface text-text-2 shadow-edge hover:text-text")}
            >
              {f.label} <span className="ml-1 opacity-60 mono">{count}</span>
            </button>
          );
        })}
      </div>
      {groups ? (
        <div className="grid gap-10">
          {groups.map((g) => (
            <div key={g}>
              <h3 className="mb-3.5 flex items-center gap-3 text-label uppercase text-text-3 mono after:h-px after:flex-1 after:bg-line">{g}</h3>
              {grid(items.filter((i) => i.group === g))}
            </div>
          ))}
        </div>
      ) : (
        <>
          {grid(all ? shown : shown.slice(0, PAGE))}
          {!all && shown.length > PAGE ? (
            <div className="mt-6 flex justify-center">
              <button type="button" onClick={() => setAll(true)} className="rounded-full bg-surface px-5 py-2.5 text-small font-[560] text-text shadow-edge hover:shadow-edge-hover">
                Show all {shown.length}
              </button>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}
