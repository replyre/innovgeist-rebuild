"use client";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { StepIcon, iconFor } from "@/components/icons";
import { cn } from "@/lib/cn";
import { useRun } from "./useRun";

type Step = { trigger: string } | { action: string };
type Ctx = { buyer: string; agent: string; interest: string; sources: string[] };
const textOf = (s: Step) => ("trigger" in s ? s.trigger : s.action);

const bubble = "max-w-[92%] rounded-m px-2.5 py-1.5 text-[12px] leading-snug shadow-edge";

function Mock({ step, ctx }: { step: Step; ctx: Ctx }) {
  const t = textOf(step);
  if ("trigger" in step)
    return (
      <div className="flex flex-wrap items-center justify-center gap-2">
        {ctx.sources.slice(0, 5).map((s) => (
          <span key={s} className="grid size-10 place-items-center rounded-m bg-surface shadow-edge">
            <BrandLogo name={s} size={24} fallback="file" />
          </span>
        ))}
      </div>
    );
  if (/sheet/i.test(t))
    return (
      <div className="w-full overflow-hidden rounded-s bg-surface text-[11px] shadow-edge">
        <div className="flex items-center gap-1.5 border-b border-line px-2 py-1">
          <BrandLogo name="Google Sheets" size={12} />
          <span className="font-[600]">Leads</span>
        </div>
        <div className="grid grid-cols-3 gap-1 px-2 py-1 text-text-3">
          <span>Name</span>
          <span>Source</span>
          <span>Agent</span>
        </div>
        <div className="grid grid-cols-3 gap-1 bg-a-50 px-2 py-1">
          <span className="font-[600]">{ctx.buyer}</span>
          <span className="truncate">{ctx.sources[0]}</span>
          <span>{ctx.agent}</span>
        </div>
      </div>
    );
  if (/alert/i.test(t))
    return (
      <div className="flex w-full items-start gap-2 rounded-m bg-surface p-2 shadow-edge">
        <BrandLogo name="WhatsApp" size={16} className="mt-0.5" />
        <span className="text-[12px] leading-snug">
          <span className="block text-[11px] text-text-3">To {ctx.agent}</span>
          New lead: {ctx.buyer}, {ctx.interest}
        </span>
      </div>
    );
  if (/reply/i.test(t))
    return (
      <div className="w-full rounded-m bg-[#EFEAE2] p-2">
        <div className={cn(bubble, "ms-auto bg-[#D9FDD3]")}>Thanks {ctx.buyer}, {ctx.agent} will message you shortly.</div>
      </div>
    );
  if (/follow/i.test(t))
    return (
      <div className="w-full rounded-m bg-[#EFEAE2] p-2">
        <p className="mb-1 text-center text-[10.5px] text-text-3">2 days later</p>
        <div className={cn(bubble, "ms-auto bg-[#D9FDD3]")}>Hi {ctx.buyer}, still looking at {ctx.interest}?</div>
      </div>
    );
  if (/remind/i.test(t))
    return (
      <div className="w-full rounded-m bg-[#EFEAE2] p-2">
        <div className={cn(bubble, "ms-auto bg-[#D9FDD3]")}>
          Reminder: see you tomorrow at 11:00.
          <span className="mt-1.5 block rounded-xs bg-white/70 py-1 text-center text-[11px] text-accent-text">Stop reminders</span>
        </div>
      </div>
    );
  return (
    <span className="grid size-12 place-items-center rounded-l bg-surface shadow-edge">
      <StepIcon name={iconFor(t)} size={22} className="text-accent-text" />
    </span>
  );
}

export function WorkflowCards({ steps, ctx }: { steps: Step[]; ctx: Ctx }) {
  const { ref, active } = useRun(steps.length, { hold: 1300 });
  return (
    <div ref={ref}>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => {
          const lit = i < active;
          return (
            <li key={i} className={cn("flex flex-col overflow-hidden rounded-l bg-surface shadow-edge transition-shadow duration-500", lit && "shadow-[0_0_0_2px_var(--color-a-200)]")}>
              <div className="grid min-h-[132px] place-items-center bg-surface-2 p-4">
                <div className={cn("w-full transition-[opacity,scale] duration-500", lit ? "scale-100 opacity-100" : "scale-[0.97] opacity-70")}>
                  <div className="flex justify-center">
                    <Mock step={s} ctx={ctx} />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <p className="text-label uppercase text-text-3 mono">
                  {String(i + 1).padStart(2, "0")} · {"trigger" in s ? "When" : "Then"}
                </p>
                <p className="mt-1 text-[15px] font-[560]">{textOf(s)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
