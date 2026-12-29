"use client";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { StepIcon, iconFor } from "@/components/icons";
import { cn } from "@/lib/cn";
import { useRun } from "./useRun";
import type { Step } from "./WorkflowLine";

const textOf = (s: Step) => ("trigger" in s ? s.trigger : s.action);

export function FlowRun({ title, steps, stack }: { title: string; steps: Step[]; stack?: string[] }) {
  const { ref, active, reduced, paused, toggle } = useRun(steps.length, { hold: 1500, rest: 3200 });
  const finished = active >= steps.length;
  return (
    <div ref={ref} className="rounded-xl bg-surface p-5 shadow-lift md:p-6" aria-label={`Example run: ${title}`} role="figure">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0">
          <p className="text-label uppercase text-text-3 mono">Automation</p>
          <p className="mt-1 truncate text-[15px] font-[600]">{title}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={cn("inline-flex h-7 items-center gap-2 rounded-full px-2.5 text-caption", finished ? "bg-ok-bg text-ok" : "bg-a-50 text-accent-text")}>
            <span className={cn("h-1.5 w-1.5 rounded-full", finished ? "bg-ok" : paused ? "bg-accent" : "bg-accent motion-safe:animate-pulse")} />
            {finished ? "Done" : paused ? "Paused" : "Running"}
          </span>
          {!reduced && !finished ? (
            <button type="button" onClick={toggle} aria-pressed={paused} className="inline-flex h-7 items-center rounded-full px-2.5 text-caption text-text-2 shadow-edge hover:text-text">
              {paused ? "Play" : "Pause"}
            </button>
          ) : null}
        </div>
      </div>
      <ol className="mt-2">
        {steps.map((s, i) => {
          const done = i < active;
          const running = i === active && !finished;
          return (
            <li key={i} className="flex items-center gap-3 py-2.5">
              <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-m transition-colors duration-500", done ? "bg-a-50 text-accent-text" : "bg-surface-2 text-text-3")}>
                <StepIcon name={iconFor(textOf(s))} />
              </span>
              <span className={cn("min-w-0 flex-1 text-small transition-colors duration-500", done || running ? "text-text" : "text-text-3")}>{textOf(s)}</span>
              <span className="grid h-5 w-5 place-items-center" aria-hidden="true">
                {done ? (
                  <StepIcon name="check" size={16} className="text-ok" />
                ) : running ? (
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-a-200 border-t-accent motion-safe:animate-spin" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-n-300" />
                )}
              </span>
            </li>
          );
        })}
      </ol>
      {stack?.length ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line pt-3 text-caption text-text-3">
          <span>Runs on</span>
          {stack.slice(0, 4).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5 text-text-2">
              <BrandLogo name={s} size={14} fallback="bolt" />
              {s}
            </span>
          ))}
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {finished ? "All steps done." : active > 0 ? `Step ${active} of ${steps.length} done: ${textOf(steps[active - 1])}` : ""}
      </p>
    </div>
  );
}
