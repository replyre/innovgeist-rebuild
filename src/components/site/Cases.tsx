import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { cn } from "@/lib/cn";
import { fmtValue } from "@/site/labels";

export type Result = { metric: string; before: number | string; after: number | string; unit: string; measuredHow: string };

const withUnit = (v: number | string, unit: string) => `${fmtValue(v)}${unit ? ` ${unit}` : ""}`;

export function ResultValue({ r, size = "lg" }: { r: Result; size?: "lg" | "sm" }) {
  const numeric = typeof r.before === "number" && typeof r.after === "number";
  const long = String(r.after).length > 14;
  const big = size === "lg" ? (long ? "text-[24px] md:text-[28px]" : "text-[34px] md:text-[42px]") : long ? "text-[19px]" : "text-[26px]";
  return (
    <>
      <p className={cn("leading-[1.05] font-[640] tracking-[-0.02em] [font-stretch:85%] text-balance", big)}>
        {numeric ? (
          <span className="inline-flex items-center gap-[0.3em]">
            <span className="text-text-dim">{withUnit(r.before, r.unit)}</span>
            <ArrowRight className="text-accent" size={size === "lg" ? 24 : 18} />
            <span>{withUnit(r.after, r.unit)}</span>
          </span>
        ) : (
          withUnit(r.after, r.unit)
        )}
      </p>
      {!numeric && r.before !== "-" ? <p className={cn("text-text-3", size === "lg" ? "mt-2 text-small" : "mt-1 text-[13px]")}>Before: {fmtValue(r.before)}</p> : null}
    </>
  );
}

export function ResultStats({ results }: { results: Result[] }) {
  if (!results.length) return null;
  const cols = results.length >= 4 ? "lg:grid-cols-4" : results.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <dl className={cn("grid gap-3 sm:grid-cols-2", cols)}>
      {results.map((r) => (
        <div key={r.metric} className="flex flex-col rounded-l bg-surface p-6 shadow-edge">
          <dt className="text-label uppercase text-text-3 mono">{r.metric}</dt>
          <dd className="mt-4 flex flex-1 flex-col">
            <ResultValue r={r} />
            <div className="mt-auto pt-5">
              <p className="border-t border-line pt-3 text-[13px] text-text-3">{r.measuredHow}</p>
            </div>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CaseCover({ logo, logoMark, shot, name, size = "lg", eager }: { logo?: string; logoMark?: boolean; shot?: { src: string; alt: string }; name: string; size?: "lg" | "sm"; eager?: boolean }) {
  if (shot) {
    return (
      <div className={cn("overflow-hidden bg-surface-2", size === "lg" ? "rounded-xl shadow-lift" : "h-full")}>
        {size === "lg" ? (
          <div className="flex h-8 items-center gap-1.5 border-b border-line bg-surface px-3" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-n-200" />
            <span className="size-2.5 rounded-full bg-n-200" />
            <span className="size-2.5 rounded-full bg-n-200" />
          </div>
        ) : null}
        <div className={cn("relative", size === "lg" ? "aspect-[16/9]" : "h-full min-h-[200px]")}>
          <Image src={shot.src} alt={shot.alt} fill loading={eager ? "eager" : undefined} sizes={size === "lg" ? "(min-width: 1024px) 45vw, 100vw" : "(min-width: 768px) 50vw, 100vw"} className="object-cover object-left-top" />
        </div>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex items-center justify-center bg-surface-2 bg-[radial-gradient(oklch(0.212_0.013_85/0.09)_1px,transparent_1px)] [background-size:18px_18px]",
        size === "lg" ? "aspect-[16/10] rounded-xl shadow-inset" : "h-full min-h-[168px]",
      )}
    >
      {logo ? (
        <div className={cn("flex items-center justify-center rounded-l bg-surface shadow-lift", logoMark ? "gap-[0.6em]" : "", size === "lg" ? "h-[46%] min-h-[132px] min-w-[52%] max-w-[360px] p-7 text-[30px]" : "h-[96px] min-w-[180px] p-5 text-[21px]")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt={logoMark ? "" : `${name} logo`} className={cn("object-contain", logoMark ? "h-[1.6em] w-auto" : "max-h-full max-w-full")} loading={eager ? "eager" : "lazy"} decoding="async" />
          {logoMark ? <span className="font-[640] tracking-[-0.01em] [font-stretch:88%]">{name}</span> : null}
        </div>
      ) : (
        <span className="text-h3 font-[640] [font-stretch:85%]">{name}</span>
      )}
    </div>
  );
}

export type CaseItem = { href: string; title: string; text: string; kicker: string; client: string; logo?: string; logoMark?: boolean; shot?: { src: string; alt: string }; result?: Result };

function Headline({ r }: { r: Result }) {
  return (
    <div className="border-t border-line pt-4">
      <p className="text-[13px] text-text-3">{r.metric}</p>
      <div className="mt-1.5">
        <ResultValue r={r} size="sm" />
      </div>
    </div>
  );
}

export function CaseCard({ item, featured, eager }: { item: CaseItem; featured?: boolean; eager?: boolean }) {
  if (!featured) return <SmallCase item={item} />;
  return (
    <Link
      href={item.href}
      className="group grid overflow-hidden rounded-xl bg-surface shadow-edge transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-edge-hover md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
    >
      <div className="min-h-[240px] overflow-hidden md:min-h-[380px]">
        <CaseCover logo={item.logo} logoMark={item.logoMark} shot={item.shot} name={item.client} size="sm" eager={eager} />
      </div>
      <div className="flex flex-col gap-4 p-7 md:p-9">
        <p className="text-label uppercase text-text-3 mono">{item.kicker}</p>
        <h3 className="text-h3 font-[620] [font-stretch:88%] text-balance">{item.title}</h3>
        <p className="text-[15px] text-text-2">{item.text}</p>
        <div className="mt-auto pt-2">{item.result ? <Headline r={item.result} /> : null}</div>
        <span className="inline-flex items-center gap-1.5 text-small font-[560] text-accent-text">
          Read the case study <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

const resultLine = (r: Result) =>
  typeof r.before === "number" && typeof r.after === "number" ? `${withUnit(r.before, r.unit)} → ${withUnit(r.after, r.unit)}` : withUnit(r.after, r.unit);

function SmallCase({ item }: { item: CaseItem }) {
  return (
    <Link href={item.href} className="group flex items-start gap-4 sm:gap-5 rounded-xl bg-surface p-6 shadow-edge transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-edge-hover">
      <div className="flex h-10 w-12 shrink-0 items-center justify-center sm:h-14 sm:w-20">
        {item.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.logo} alt={`${item.client} logo`} className="max-h-full max-w-full object-contain" loading="lazy" decoding="async" />
        ) : (
          <span className="text-h4 font-[640]">{item.client.slice(0, 2)}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-label uppercase text-text-3 mono">{item.kicker}</p>
        <h3 className="mt-2 text-h4 font-[620] [font-stretch:88%] text-balance">{item.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-[15px] text-text-2">{item.text}</p>
        {item.result ? (
          <p className="mt-3 text-small text-text-2">
            {item.result.metric}: <span className="font-[620] text-text">{resultLine(item.result)}</span>
          </p>
        ) : null}
        <span className="mt-3 inline-flex items-center gap-1.5 text-small font-[560] text-accent-text">
          Read the case study <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function CaseGrid({ items, eager }: { items: CaseItem[]; eager?: boolean }) {
  if (!items.length) return null;
  const [first, ...rest] = items;
  return (
    <div className="grid gap-4">
      <CaseCard item={first} featured eager={eager} />
      {rest.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {rest.map((i) => (
            <CaseCard key={i.href} item={i} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function CaseFacts({ rows, stack, website, built }: { rows: [string, ReactNode][]; stack: string[]; website?: string; built: { href: string; label: string }[] }) {
  return (
    <aside className="rounded-xl bg-surface p-6 shadow-edge max-lg:order-first lg:sticky lg:top-24">
      <dl className="grid gap-4">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 border-b border-line pb-4">
            <dt className="text-label uppercase text-text-3 mono">{k}</dt>
            <dd className="text-small font-[560]">{v}</dd>
          </div>
        ))}
      </dl>
      {stack.length ? (
        <div className="mt-5">
          <p className="text-label uppercase text-text-3 mono">Built with</p>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {stack.map((s) => (
              <li key={s} className="rounded-full bg-surface-2 px-2.5 py-1 text-[13px] text-text-2 shadow-inset">
                {s}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {built.length ? (
        <div className="mt-5">
          <p className="text-label uppercase text-text-3 mono">Automation</p>
          <ul className="mt-2 grid gap-1.5">
            {built.map((b) => (
              <li key={b.href}>
                <Link href={b.href} className="inline-flex items-center gap-1.5 text-small font-[560] text-accent-text hover:underline">
                  {b.label} <ArrowRight />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {website ? (
        <a href={website} target="_blank" rel="noopener" className="mt-6 flex items-center justify-between rounded-l bg-surface-2 px-4 py-3 text-small font-[560] shadow-inset transition-colors hover:bg-n-100">
          {new URL(website).hostname.replace(/^www\./, "")}
          <ArrowUpRight />
        </a>
      ) : null}
    </aside>
  );
}
