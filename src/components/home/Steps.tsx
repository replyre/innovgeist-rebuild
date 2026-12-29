import Link from "next/link";
import type { CSSProperties } from "react";
import { btnPrimary } from "@/components/blocks";
import s from "./Steps.module.css";
import { StepsReveal } from "./StepsReveal";

const v = (vars: Record<string, number>) => Object.fromEntries(Object.entries(vars).map(([k, n]) => [`--${k}`, n])) as CSSProperties;

const tick = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="flex-none" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

function AuditVisual() {
  const rows = ["Website form", "WhatsApp", "Lead ad"];
  return (
    <div className="flex h-full flex-col justify-center gap-2">
      {rows.map((r, k) => (
        <div key={r} className={`${s.item} flex items-center justify-between rounded-lg border border-line bg-n-0 px-3 py-2 text-[13px]`} style={v({ k })}>
          <span className="text-n-800">{r}</span>
          <span className={`${s.swap} text-[11px] text-n-600 mono`}>
            <span className={`${s.pending} flex items-center gap-1.5`} style={v({ k })}>
              <span className={`${s.live} size-1.5 rounded-full bg-accent`} />
              testing
            </span>
            <span className={`${s.tick} items-center gap-1.5`} style={v({ k })}>
              <span className="text-ok">{tick}</span>
              timed
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

function BuildVisual() {
  const sources = ["Forms", "Ads", "Portals"];
  const outs = [
    { name: "WhatsApp", cls: "bg-[#25D366]/12 text-[#128C4A]" },
    { name: "Google Sheet", cls: "bg-ok-bg text-ok" },
    { name: "Reminders", cls: "bg-accent-soft text-accent-text" },
  ];
  return (
    <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-3">
      <div className="flex flex-col gap-1.5">
        {sources.map((src, k) => (
          <span key={src} className={`${s.item} rounded-md border border-line bg-n-0 px-2.5 py-1.5 text-center text-[12.5px] text-n-800`} style={v({ k })}>
            {src}
          </span>
        ))}
      </div>
      <svg width="28" height="80" viewBox="0 0 28 80" fill="none" className="text-line-strong" aria-hidden="true">
        <path className={s.path} d="M0 14 C14 14 14 40 28 40" stroke="currentColor" strokeWidth="1.5" />
        <path className={s.path} d="M0 40 H28" stroke="currentColor" strokeWidth="1.5" />
        <path className={s.path} d="M0 66 C14 66 14 40 28 40" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <div className="flex flex-col gap-1.5">
        {outs.map((o, k) => (
          <span key={o.name} className={`${s.out} rounded-md px-2.5 py-1.5 text-center text-[12.5px] font-[560] ${o.cls}`} style={v({ k })}>
            {o.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function ResultVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-3.5">
      <p className="text-[11px] tracking-[0.04em] text-n-600 uppercase mono">Reply time</p>
      {[
        { label: "Before", w: "92%", cls: "bg-n-300" },
        { label: "After", w: "14%", cls: "bg-accent" },
      ].map((b, k) => (
        <div key={b.label} className="grid grid-cols-[52px_1fr] items-center gap-3">
          <span className="text-[12.5px] text-n-700">{b.label}</span>
          <span className="h-2.5 rounded-full bg-n-100">
            <span className={`${s.bar} block h-full rounded-full ${b.cls}`} style={{ width: b.w, ...v({ k }) }} />
          </span>
        </div>
      ))}
      <p className={`${s.note} flex items-center gap-1.5 text-[12.5px] text-n-700`}>
        <span className="text-accent">{tick}</span>Before/after report
      </p>
    </div>
  );
}

const STEPS = [
  { day: "Day 1–3", title: "Free audit", text: "We send test enquiries to your business and measure if, and how fast, you reply. You keep the report either way.", Visual: AuditVisual },
  { day: "Day 4–14", title: "We build your follow-up engine", text: "Instant replies, team alerts, follow-ups and appointment reminders, connected to your forms, ads, portals and WhatsApp number.", Visual: BuildVisual },
  { day: "Day 30", title: "You see the difference in numbers", text: "Reply times, follow-ups sent and reminders confirmed, before and after. If reply time didn\u2019t improve, month two is free.", Visual: ResultVisual },
];

export function Steps({ audit }: { audit: string }) {
  return (
    <>
      <StepsReveal className={`${s.root} relative grid gap-4 md:grid-cols-3 xl:gap-5`}>
        <span className={`${s.line} pointer-events-none absolute top-[34px] right-[16%] left-[16%] hidden h-px bg-line-strong md:block`} aria-hidden="true" />
        {STEPS.map(({ day, title, text, Visual }, i) => (
          <li key={day} className={`${s.card} relative flex flex-col rounded-[20px] border border-line bg-surface-2 p-3 pb-6`} style={v({ c: i })}>
            <div className="flex items-center justify-between px-3 pt-3 pb-4">
              <span className="flex items-center gap-2 rounded-full border border-line bg-n-0 py-1 pr-3 pl-2 text-[12px] font-[560] text-n-900 mono">
                <span className={`${s.dot} size-2 rounded-full bg-accent`} aria-hidden="true" />
                {day}
              </span>
              <span className="text-[11px] text-n-500 mono">0{i + 1} / 03</span>
            </div>
            <div className="h-[150px] rounded-[14px] border border-line bg-n-50 p-4" aria-hidden="true">
              <Visual />
            </div>
            <h3 className="mt-5 px-3 text-[20px] font-[600] tracking-[-0.012em] [font-stretch:92%]">{title}</h3>
            <p className="mt-1.5 px-3 text-[15.5px] text-n-700 text-pretty">{text}</p>
          </li>
        ))}
      </StepsReveal>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href={audit} className={btnPrimary}>
          Get a free audit
        </Link>
        <p className="text-[15px] text-n-700">No new software to learn. You keep every login.</p>
      </div>
    </>
  );
}
