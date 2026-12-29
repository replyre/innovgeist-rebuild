"use client";

import dynamic from "next/dynamic";
import type React from "react";
import { useMedia } from "@/lib/useMedia";
import { COL, ROW, type Layout, type Output, type Source } from "./flowLayout";

const Canvas = dynamic(() => import("./LeadFlowCanvas"), { ssr: false });

type Step = { trigger: string } | { action: string };

const OUTPUT_LOGO: [RegExp, string][] = [
  [/sheet/i, "Google Sheets"],
  [/whatsapp|alerted|reply|follow-up|reminder/i, "WhatsApp"],
];

function heightFor(layout: Layout, sources: number, outputs: number) {
  if (layout === "row") return Math.max(sources * ROW.srcGap, outputs * ROW.outGap) + 48;
  return Math.ceil(sources / 2) * COL.srcGap + 40 + COL.hubH + 50 + outputs * COL.outGap + 24;
}

export function LeadSources({ sources, steps }: { sources: Source[]; steps: Step[] }) {
  const outputs: Output[] = steps
    .filter((s): s is { action: string } => "action" in s)
    .slice(0, 5)
    .map((s) => ({ text: s.action, brand: OUTPUT_LOGO.find(([r]) => r.test(s.action))?.[1] }));
  const layout: Layout = useMedia("(min-width: 1024px)", true) ? "row" : "column";
  const still = useMedia("(prefers-reduced-motion: reduce)");
  const style = { "--h-row": `${heightFor("row", sources.length, outputs.length)}px`, "--h-col": `${heightFor("column", sources.length, outputs.length)}px` } as React.CSSProperties;

  return (
    <div>
      <div
        aria-hidden="true"
        className="relative h-(--h-col) overflow-hidden rounded-xl bg-surface-2 lg:h-(--h-row) [background-image:radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:18px_18px]"
        style={style}
      >
        <Canvas sources={sources} outputs={outputs} layout={layout} still={still} />
      </div>
      <div className="sr-only">
        <h3>Where leads come from</h3>
        <ul>
          {sources.map((s) => (
            <li key={s.name}>
              {s.name}: {s.via}
            </li>
          ))}
        </ul>
        <h3>What happens next</h3>
        <ol>
          {outputs.map((o) => (
            <li key={o.text}>{o.text}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
