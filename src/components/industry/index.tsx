import Link from "next/link";
import type { ReactNode } from "react";
import { arrowIcon, linkArrow } from "@/components/blocks";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ArrowRight, StepIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

const AREA_ICONS: [RegExp, string][] = [
  [/admission|enquir|lead|booking/i, "user"],
  [/fee|money|billing|account|commission|payroll|rent|insurance/i, "card"],
  [/attendance|academic/i, "check"],
  [/parent|communication|review|retention|owner/i, "message"],
  [/recall|aftercare/i, "bell"],
  [/staff|team|internal/i, "calendar"],
  [/stock|report/i, "chart"],
  [/compliance|hygiene/i, "file"],
  [/listing/i, "pin"],
  [/viewing/i, "calendar"],
  [/deal|document|record|front desk/i, "file"],
  [/package|gift/i, "star"],
];
export const areaIcon = (area: string) => AREA_ICONS.find(([r]) => r.test(area))?.[1] ?? "bolt";
export const areaId = (area: string) => `area-${area.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;

const STACK_ICON: Record<string, string> = { AI: "sparkle", "Google Calendar": "calendar", "Google Forms": "table", "Google Drive": "file", "Google Docs": "file", "Apps Script": "table" };

export function AreaChips({ areas }: { areas: string[] }) {
  return (
    <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-line pt-5">
      {areas.map((a) => (
        <li key={a}>
          <a href={`#${areaId(a)}`} className="inline-flex items-center gap-1.5 text-small text-text-2 transition-colors hover:text-accent-text">
            <StepIcon name={areaIcon(a)} size={15} className="text-accent" />
            {a}
          </a>
        </li>
      ))}
    </ul>
  );
}

type Moment = { time: string; title: string; channel: "whatsapp" | "sheet" | "email" | "calendar" | "form"; lines: string[]; href?: string };

const CHANNEL: Record<Moment["channel"], { label: string; logo?: string; icon?: string }> = {
  whatsapp: { label: "WhatsApp", logo: "WhatsApp" },
  sheet: { label: "Google Sheets", logo: "Google Sheets" },
  email: { label: "Gmail", logo: "Gmail" },
  calendar: { label: "Calendar", icon: "calendar" },
  form: { label: "Form", icon: "table" },
};

function MomentUi({ m }: { m: Moment }) {
  if (m.channel === "whatsapp")
    return (
      <div className="grid gap-1.5 rounded-m bg-[#ECE5DD] p-3">
        <p className="max-w-[92%] rounded-[10px] rounded-tl-[3px] bg-white px-3 py-2 text-[13.5px] leading-snug text-[#111B21] shadow-[0_1px_0_oklch(0_0_0/0.08)]">{m.lines[0]}</p>
        {m.lines.slice(1).map((l) => (
          <p key={l} className="max-w-[92%] rounded-[10px] bg-white/80 px-3 py-1.5 text-center text-[12.5px] font-[560] text-[#027EB5]">
            {l}
          </p>
        ))}
      </div>
    );
  if (m.channel === "sheet")
    return (
      <div className="overflow-hidden rounded-m text-[12.5px] shadow-[inset_0_0_0_1px_var(--color-line)]">
        {m.lines.map((l, i) => (
          <div key={l} className={cn("grid grid-cols-[28px_1fr] border-line", i ? "border-t" : "")}>
            <span className="border-e border-line bg-surface-2 py-2 text-center text-text-3 mono">{i + 2}</span>
            <span className={cn("px-2.5 py-2", i === 0 ? "text-text" : "bg-ok-bg text-text-2")}>{l}</span>
          </div>
        ))}
      </div>
    );
  if (m.channel === "email")
    return (
      <div className="rounded-m bg-bg p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
        <p className="text-[13px] font-[600]">{m.title}</p>
        {m.lines.map((l) => (
          <p key={l} className="mt-1 text-[12.5px] text-text-2">
            {l}
          </p>
        ))}
      </div>
    );
  if (m.channel === "calendar")
    return (
      <div className="flex gap-3 rounded-m bg-bg p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
        <span className="w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
        <div>
          <p className="text-[13px] font-[600]">{m.lines[0]}</p>
          {m.lines.slice(1).map((l) => (
            <p key={l} className="mt-1 text-[12.5px] text-accent-text">
              {l}
            </p>
          ))}
        </div>
      </div>
    );
  return (
    <ul className="grid gap-1.5 rounded-m bg-bg p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
      {m.lines.map((l, i) => (
        <li key={l} className="flex items-center gap-2 text-[12.5px] text-text-2">
          <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px]", i === 0 ? "bg-accent text-white" : "shadow-[inset_0_0_0_1.5px_var(--color-line-strong)]")}>
            {i === 0 ? <StepIcon name="check" size={11} /> : null}
          </span>
          {l}
        </li>
      ))}
    </ul>
  );
}

export function DayTimeline({ moments }: { moments: Moment[] }) {
  return (
    <ol className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
      {moments.map((m) => {
        const ch = CHANNEL[m.channel];
        const body = (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-n-900 px-2.5 py-1 text-[12px] text-white mono">{m.time}</span>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-text-3">
                {ch.logo ? <BrandLogo name={ch.logo} size={14} /> : <StepIcon name={ch.icon ?? "bolt"} size={14} className="text-accent" />}
                {ch.label}
              </span>
            </div>
            <h3 className="mt-3 mb-3 text-[16.5px] font-[600]">{m.title}</h3>
            <MomentUi m={m} />
            {m.href ? (
              <span className={cn(linkArrow, "mt-auto pt-4 text-[13.5px]")}>
                See this automation <ArrowRight className={arrowIcon} />
              </span>
            ) : null}
          </>
        );
        return (
          <li key={m.time + m.title} className="w-[82%] shrink-0 snap-start sm:w-auto">
            {m.href ? (
              <Link href={m.href} className="group flex h-full flex-col rounded-l bg-surface p-5 shadow-edge transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-edge-hover">
                {body}
              </Link>
            ) : (
              <div className="flex h-full flex-col rounded-l bg-surface p-5 shadow-edge">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function FactsBand({ facts }: { facts: { value: string; label: string; source?: { title: string; url: string; publisher: string } }[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-xl bg-line shadow-edge md:grid-cols-3">
      {facts.map((f) => (
        <li key={f.value} className="flex flex-col bg-surface p-7">
          <p className="text-[44px] leading-none font-[640] tracking-[-0.03em] text-accent-text [font-stretch:85%]">{f.value}</p>
          <p className="mt-3 text-body text-text-2">{f.label}</p>
          {f.source ? (
            <a href={f.source.url} target="_blank" rel="noopener" className="mt-auto pt-4 text-[12.5px] text-text-3 hover:text-accent-text">
              Source: {f.source.publisher}
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function AreaBand({ area, problems, children }: { area: string; problems: { title: string; detail: string }[]; children: ReactNode }) {
  return (
    <section id={areaId(area)} aria-labelledby={`${areaId(area)}-h`} className="scroll-mt-36 border-t border-line py-10 first:border-t-0 first:pt-2">
      <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] xl:gap-12">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-m bg-a-100 text-accent-text">
              <StepIcon name={areaIcon(area)} size={20} />
            </span>
            <div>
              <h3 id={`${areaId(area)}-h`} className="text-h4 font-[640] [font-stretch:90%]">
                {area}
              </h3>
              {problems.length ? <p className="text-[13px] text-text-3">What goes wrong today</p> : null}
            </div>
          </div>
          {problems.length ? (
            <>
              <ul className="mt-4 grid gap-3.5">
                {problems.map((p) => (
                  <li key={p.title} className="grid grid-cols-[18px_1fr] gap-2.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true" className="mt-1 text-bad">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                    <div>
                      <p className="text-[15px] font-[600]">{p.title}</p>
                      <p className="mt-0.5 text-[14px] text-text-2">{p.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
        <div className="grid content-start gap-4">{children}</div>
      </div>
    </section>
  );
}

export function FlowTile({ href, title, description, steps, stack }: { href: string; title: string; description: string; steps: string[]; stack: string[] }) {
  return (
    <Link href={href} className="group grid gap-5 rounded-l bg-surface p-6 shadow-edge transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-edge-hover md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col">
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-[12.5px] font-[560] text-accent-text">
          <StepIcon name="flow" size={14} />
          Full workflow
        </p>
        <h4 className="mt-2 text-h4 font-[620] [font-stretch:92%]">{title}</h4>
        <p className="mt-1.5 line-clamp-3 text-[14.5px] text-text-2">{description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
          <span className="flex items-center gap-1.5">
            {stack.slice(0, 5).map((s) => (
              <BrandLogo key={s} name={s} size={18} fallback={STACK_ICON[s] ?? "bolt"} className="text-accent" />
            ))}
          </span>
          <span className={linkArrow}>
            See how it works <ArrowRight className={arrowIcon} />
          </span>
        </div>
      </div>
      <ol className="grid content-center gap-2 rounded-m bg-surface-2 p-4">
        {steps.map((s, i) => (
          <li key={s} className="grid grid-cols-[22px_1fr] items-start gap-2.5 text-[13.5px]">
            <span className={cn("flex h-[22px] w-[22px] items-center justify-center rounded-full text-[11px] mono", i === 0 ? "bg-accent text-white" : "bg-surface text-text-2 shadow-edge")}>{i + 1}</span>
            <span className={i === 0 ? "font-[560] text-text" : "text-text-2"}>{s}</span>
          </li>
        ))}
      </ol>
    </Link>
  );
}
