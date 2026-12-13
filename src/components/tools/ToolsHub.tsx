"use client";

import { useState } from "react";
import { FeaturedList, type CardItem } from "@/components/blocks";

export type HubTool = CardItem & { type: string };
const LABEL: Record<string, string> = { interactive: "Generators & calculators", templates: "Templates", external: "Apps" };

export function ToolsHub({ items }: { items: HubTool[] }) {
  const types = Array.from(new Set(items.map((i) => i.type)));
  const [type, setType] = useState<string | null>(null);
  const shown = type ? items.filter((i) => i.type === type) : items;
  return (
    <>
      {types.length > 1 ? (
        <div role="group" aria-label="Filter tools" className="mb-6 flex flex-wrap gap-2">
          {[null, ...types].map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className="h-[34px] rounded-full bg-surface px-3 text-[13.5px] text-text-2 shadow-[inset_0_0_0_1px_var(--color-line-strong)] aria-pressed:bg-n-900 aria-pressed:text-n-0 aria-pressed:shadow-none"
            >
              {t ? LABEL[t] ?? t : "All"}
            </button>
          ))}
        </div>
      ) : null}
      <FeaturedList items={shown} similarLabel="More free tools" />
    </>
  );
}
