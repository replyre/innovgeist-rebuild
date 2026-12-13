"use client";

import { StepIcon, iconFor } from "@/components/icons";
import { cn } from "@/lib/cn";
import { useRun } from "./useRun";

export type Step = { trigger: string } | { action: string };
const textOf = (s: Step) => ("trigger" in s ? s.trigger : s.action);

export function WorkflowLine({ steps }: { steps: Step[] }) {
  const { ref, active } = useRun(steps.length, { hold: 1100 });
  return (
    <div ref={ref} className="not-prose my-8">
      <ol className="grid gap-4 md:auto-cols-fr md:grid-flow-col md:gap-0">
        {steps.map((s, i) => {
          const done = i < active;
          const current = i === active - 1;
          return (
            <li key={i} className="relative flex gap-3 md:block md:pe-6">
              <span
                className={cn(
                  "relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full transition-[background-color,color,box-shadow] duration-500",
                  done ? "bg-accent text-white" : "bg-surface text-text-3 shadow-[inset_0_0_0_1px_var(--color-line-strong)]",
                  current && "shadow-[0_0_0_5px_var(--color-a-100)]",
                )}
              >
                <StepIcon name={iconFor(textOf(s))} size={17} />
              </span>
              {i < steps.length - 1 ? (
                <span aria-hidden="true" className="absolute top-5 start-10 hidden h-px w-[calc(100%-2.5rem)] overflow-hidden bg-line-strong md:block">
                  <span className={cn("block h-full bg-accent transition-transform duration-700 ease-out rtl:origin-right ltr:origin-left", i < active - 1 ? "scale-x-100" : "scale-x-0")} />
                </span>
              ) : null}
              <div className="md:mt-4">
                <p className="text-label uppercase text-text-3 mono">
                  {String(i + 1).padStart(2, "0")} · {"trigger" in s ? "When" : "Then"}
                </p>
                <p className={cn("mt-1 text-[15px] transition-colors duration-500", done ? "text-text" : "text-text-2")}>{textOf(s)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
