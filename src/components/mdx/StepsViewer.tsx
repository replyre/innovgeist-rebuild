"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMedia } from "@/lib/useMedia";

const INTERVAL = 6000;

export function StepsViewer({ steps }: { steps: { title: string; body: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const calm = useMedia("(prefers-reduced-motion: reduce)", true);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    const el = ref.current;
    if (!el) return;
    io.observe(el);
    const on = () => setHold(true);
    const off = () => setHold(false);
    el.addEventListener("pointerenter", on);
    el.addEventListener("pointerleave", off);
    el.addEventListener("focusin", on);
    el.addEventListener("focusout", off);
    return () => {
      io.disconnect();
      el.removeEventListener("pointerenter", on);
      el.removeEventListener("pointerleave", off);
      el.removeEventListener("focusin", on);
      el.removeEventListener("focusout", off);
    };
  }, []);

  const running = visible && !hold && !calm;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % steps.length), INTERVAL);
    return () => clearTimeout(t);
  }, [running, active, steps.length]);

  return (
    <div
      ref={ref}
      className="not-prose my-8 grid gap-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]"
    >
      <div role="tablist" aria-orientation="vertical" aria-label="Steps" className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
        {steps.map((s, i) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            id={`step-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`step-panel-${i}`}
            onClick={() => setActive(i)}
            className={cn(
              "relative flex shrink-0 items-center gap-3 overflow-hidden rounded-m px-3.5 py-3 text-start transition-colors",
              i === active ? "bg-surface shadow-edge" : "text-text-2 hover:bg-surface-2",
            )}
          >
            <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[12px] mono", i === active ? "bg-accent text-white" : "bg-surface-2 text-text-3")}>{i + 1}</span>
            <span className="text-[15px] font-[560]">{s.title}</span>
            {i === active && running ? (
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-[step-progress_6s_linear_forwards] bg-accent rtl:origin-right" />
            ) : null}
          </button>
        ))}
      </div>
      {steps.map((s, i) => (
        <div
          key={s.title}
          role="tabpanel"
          id={`step-panel-${i}`}
          aria-labelledby={`step-tab-${i}`}
          hidden={i !== active}
          className="rounded-xl bg-surface p-7 shadow-edge"
        >
          <p className="text-label uppercase text-text-3 mono">
            Step {i + 1} of {steps.length}
          </p>
          <h3 className="mt-2 text-[22px] leading-tight font-[620] tracking-[-0.015em]">{s.title}</h3>
          <div className="mt-3 text-body text-text-2 [&_p]:my-0 [&_p+p]:mt-3 [&_strong]:text-text">{s.body}</div>
        </div>
      ))}
    </div>
  );
}
