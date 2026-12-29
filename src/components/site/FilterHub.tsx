"use client";

import { useState } from "react";
import { FeaturedList, type CardItem } from "@/components/blocks";

export type FilterItem = CardItem & { group: string };

export function FilterHub({ items, labels = {}, ariaLabel, similarLabel, eager }: { items: FilterItem[]; labels?: Record<string, string>; ariaLabel: string; similarLabel: string; eager?: boolean }) {
  const groups = Array.from(new Set(items.map((i) => i.group)));
  const [group, setGroup] = useState<string | null>(null);
  const shown = group ? items.filter((i) => i.group === group) : items;
  return (
    <>
      {groups.length > 1 ? (
        <div role="group" aria-label={ariaLabel} className="mb-6 flex flex-wrap gap-2">
          {[null, ...groups].map((g) => (
            <button
              key={g ?? "all"}
              type="button"
              aria-pressed={group === g}
              onClick={() => setGroup(g)}
              className="h-[34px] rounded-full bg-surface px-3 text-[13.5px] text-text-2 shadow-[inset_0_0_0_1px_var(--color-line-strong)] aria-pressed:bg-n-900 aria-pressed:text-n-0 aria-pressed:shadow-none"
            >
              {g ? (labels[g] ?? g) : "All"}
            </button>
          ))}
        </div>
      ) : null}
      <FeaturedList items={shown} similarLabel={similarLabel} eager={eager} />
    </>
  );
}
