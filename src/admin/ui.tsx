import { cn } from "@/lib/cn";
import { INDUSTRIES, SOURCES } from "@/leads/options";
import type { LeadStatus } from "@/leads/server/db";

export const industryLabel = (v?: string) => INDUSTRIES.find((i) => i.value === v)?.label ?? v ?? "";
export const sourceLabel = (v: string) => SOURCES.find((s) => s.value === v)?.label ?? v;

const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
const fmtFull = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
export const when = (d?: Date) => (d ? fmt.format(d) : "");
export const whenFull = (d?: Date) => (d ? `${fmtFull.format(d)} IST` : "");

const TONE: Record<LeadStatus, string> = {
  new: "bg-accent-soft text-accent-text",
  contacted: "bg-warn-bg text-warn",
  qualified: "bg-a-100 text-a-800",
  won: "bg-ok-bg text-ok",
  lost: "bg-surface-3 text-text-3",
  spam: "bg-bad-bg text-bad",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-caption font-[560] capitalize", TONE[status])}>{status}</span>;
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-l bg-surface p-5 shadow-edge", className)}>{children}</div>;
}

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-h2 font-[640]">{title}</h1>
        {sub ? <p className="mt-1 text-small text-text-3">{sub}</p> : null}
      </div>
      {children}
    </div>
  );
}

export const btn = "inline-flex h-9 items-center rounded-m px-3.5 text-small font-[560] transition-colors";
export const btnPrimary = `${btn} bg-accent text-white hover:bg-accent-hover`;
export const btnSecondary = `${btn} bg-surface shadow-edge hover:shadow-edge-hover`;
export const input = "h-9 rounded-m bg-surface px-3 text-small shadow-[inset_0_0_0_1px_var(--color-line-strong)] focus:outline-none focus:shadow-[inset_0_0_0_1px_var(--color-accent),0_0_0_3px_var(--color-a-100)]";
