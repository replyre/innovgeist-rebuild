"use client";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";
import { useRun } from "./useRun";

type Thread = { message: string; reply: string; buyer?: string; agent?: string; interest?: string };

const show = (on: boolean) => cn("transition-[opacity,translate] duration-500 ease-out", on ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0");

export function LeadDemo({ thread, source }: { thread: Thread; source: string }) {
  const { ref, active, reduced, paused, toggle } = useRun(5, { hold: 1500, rest: 3200 });
  const buyer = thread.buyer ?? "New buyer";
  const agent = thread.agent ?? "your agent";
  const interest = thread.interest ?? "Property enquiry";
  const finished = active >= 5;

  return (
    <div ref={ref} className="relative rounded-xl bg-surface p-4 shadow-lift sm:p-5">
      <div className="mb-3.5 flex items-center justify-between">
        <p className="text-label uppercase text-text-3 mono">Live example</p>
        {!reduced && !finished ? (
          <button type="button" onClick={toggle} aria-pressed={paused} className="rounded-s px-2 py-1 text-caption text-text-2 hover:bg-surface-2">
            {paused ? "Play" : "Pause"}
          </button>
        ) : null}
      </div>

      <div className={cn("flex items-center gap-3 rounded-m bg-surface-2 p-3", show(active >= 1))}>
        <span className="grid size-9 shrink-0 place-items-center rounded-s bg-surface">
          <BrandLogo name={source} size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-caption text-text-3">New enquiry · {source}</span>
          <span className="block truncate text-[15px] font-[600]">
            {buyer} · {interest}
          </span>
        </span>
        <span className="text-caption text-text-3 mono">now</span>
      </div>

      <div className={cn("mt-3 overflow-hidden rounded-m shadow-edge", show(active >= 2))}>
        <div className="flex items-center gap-2 border-b border-line bg-surface-2 px-3 py-2">
          <BrandLogo name="Google Sheets" size={16} />
          <span className="text-caption font-[600]">Leads</span>
        </div>
        <table className="w-full text-start text-[12.5px]">
          <thead className="text-text-3">
            <tr>
              <th className="px-3 py-1.5 text-start font-[500]">Name</th>
              <th className="px-3 py-1.5 text-start font-[500]">Source</th>
              <th className="px-3 py-1.5 text-start font-[500]">Agent</th>
              <th className="px-3 py-1.5 text-start font-[500]">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-a-50">
              <td className="px-3 py-1.5 font-[600]">{buyer}</td>
              <td className="px-3 py-1.5">{source}</td>
              <td className="px-3 py-1.5">{agent}</td>
              <td className="px-3 py-1.5">
                <span className={cn("rounded-xs px-1.5 py-0.5 text-[11.5px]", active >= 5 ? "bg-ok-bg text-ok" : "bg-surface-2 text-text-2")}>{active >= 5 ? "Replied" : "New"}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className={cn("mt-3 flex items-start gap-2.5 rounded-m bg-surface p-3 shadow-edge", show(active >= 3))}>
        <BrandLogo name="WhatsApp" size={20} className="mt-0.5" />
        <span className="min-w-0 text-[13px]">
          <span className="block text-caption text-text-3">Alert to {agent}</span>
          New lead: {buyer}, {interest}, from {source}. Tap to reply.
        </span>
      </div>

      <div className={cn("mt-3 rounded-m bg-[#EFEAE2] p-3", show(active >= 4))}>
        <div className="max-w-[85%] rounded-m rounded-ss-xs bg-white px-3 py-2 text-[13px] shadow-edge">{thread.message}</div>
        <div className={cn("ms-auto mt-2 max-w-[85%] rounded-m rounded-se-xs bg-[#D9FDD3] px-3 py-2 text-[13px] shadow-edge", show(active >= 5))}>{thread.reply}</div>
      </div>

      <p className="sr-only" aria-live="polite">
        {active >= 1 ? `Enquiry from ${buyer} on ${source}.` : ""} {active >= 2 ? "Added to the leads sheet." : ""} {active >= 3 ? `${agent} alerted on WhatsApp.` : ""} {active >= 5 ? "Instant reply sent." : ""}
      </p>
    </div>
  );
}
