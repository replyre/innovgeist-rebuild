import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { arrowIcon, linkArrow } from "@/components/blocks";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ArrowRight, ArrowUpRight, StepIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { logoFor } from "@/site/logos";

export const CLIENTS = [
  { key: "spacelabs", name: "Space.Labs", h: 34 },
  { key: "commons", name: "Commons by Whiskora", h: 30 },
  { key: "kull", name: "Kull", h: 50 },
  { key: "acaera", name: "Acaera", h: 42 },
  { key: "entrybridge", name: "EntryBridge", h: 34 },
  { key: "scholaraxis", name: "Scholaraxis", h: 40 },
  { key: "sicksyx", name: "SickSyx", h: 18 },
  { key: "houseofpehr", name: "House of Pehr", h: 50 },
  { key: "digidukaan", name: "DigiDukaan", h: 42 },
];

export function ClientWall() {
  return (
    <ul
      className="grid grid-cols-3 overflow-hidden rounded-xl bg-line shadow-edge lg:grid-cols-9 [&>li]:bg-surface"
      style={{ gap: 1 }}
    >
      {CLIENTS.map((c) => (
        <li
          key={c.key}
          className="flex h-20 items-center justify-center px-3 sm:h-24 sm:px-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/about/logo-${c.key}.webp`}
            alt={c.name}
            style={{ "--h": `${c.h}px` } as CSSProperties}
            className="h-[calc(var(--h)*0.7)] w-auto max-w-full object-contain sm:h-(--h)"
            loading="lazy"
            decoding="async"
          />
        </li>
      ))}
    </ul>
  );
}

export function StatGrid({
  stats,
}: {
  stats: { value: string; label: string }[];
}) {
  return (
    <dl
      className="grid h-full grid-cols-2 overflow-hidden rounded-xl bg-line shadow-edge"
      style={{ gap: 1 }}
    >
      {stats.map((s) => (
        <div
          key={s.label}
          className="flex flex-col justify-end bg-surface p-6 md:p-7"
        >
          <dd className="text-[clamp(2.2rem,4vw,3.1rem)] leading-none font-[640] [font-stretch:85%] text-accent-text">
            {s.value}
          </dd>
          <dt className="mt-2.5 text-[14.5px] text-text-2">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}

export function CaseImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-[2.2/1] overflow-hidden rounded-xl bg-surface-2 shadow-edge">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover object-top"
      />
    </div>
  );
}

export function LogoTile({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="flex aspect-[2.2/1] items-center justify-center rounded-xl bg-surface shadow-edge">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="h-[62%] w-auto object-contain"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

export function CaseStudy({
  name,
  tag,
  lede,
  text,
  points,
  href,
  story,
  visual,
  flip,
}: {
  name: string;
  tag: string;
  lede: string;
  text: string;
  points: string[];
  href?: { url: string; label: string };
  story?: { href: string; label: string };
  visual: ReactNode;
  flip?: boolean;
}) {
  return (
    <article className="grid grid-cols-1 items-center gap-8 border-t border-line py-12 first:border-0 first:pt-2 lg:grid-cols-2 lg:gap-14">
      <div className={cn(flip && "lg:order-2")}>{visual}</div>
      <div>
        <span className="rounded-full bg-surface-2 px-3 py-1 text-[12.5px] font-[560] text-text-2">
          {tag}
        </span>
        <h3 className="mt-4 text-h2 font-[620] [font-stretch:88%]">{name}</h3>
        <p className="mt-1.5 text-lead font-[560] text-n-800">{lede}</p>
        <p className="mt-3 text-[15.5px] text-text-2 text-pretty">{text}</p>
        <ul className="mt-5 grid gap-x-5 gap-y-2 sm:grid-cols-2">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-2 text-[14.5px]">
              <StepIcon
                name="check"
                size={16}
                className="mt-0.5 shrink-0 text-accent"
              />
              {p}
            </li>
          ))}
        </ul>
        {href || story ? (
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {story ? (
              <Link href={story.href} className={linkArrow}>
                {story.label} <ArrowRight className={arrowIcon} />
              </Link>
            ) : null}
            {href ? (
              <a
                href={href.url}
                target="_blank"
                rel="noopener"
                className={linkArrow}
              >
                {href.label} <ArrowUpRight className={arrowIcon} />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function MoreWork({
  items,
}: {
  items: {
    logo?: string;
    name: string;
    tag: string;
    text: string;
    href?: string;
  }[];
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((w) => {
        const inner = (
          <>
            <div className="flex h-10 items-center">
              {w.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/images/about/logo-${w.logo}.webp`}
                  alt=""
                  className="h-9 w-auto max-w-[120px] object-contain"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-m bg-accent-soft text-[13px] font-[640] text-accent-text">
                  {w.name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")
                    .slice(0, 2)}
                </span>
              )}
            </div>
            <p className="mt-4 text-[12.5px] font-[560] text-text-3">{w.tag}</p>
            <h3 className="mt-1 text-h4 font-[600]">{w.name}</h3>
            <p className="mt-1.5 text-[14.5px] text-text-2 text-pretty">
              {w.text}
            </p>
            {w.href ? (
              <span className={cn(linkArrow, "mt-auto pt-4")}>
                See the product <ArrowRight className={arrowIcon} />
              </span>
            ) : null}
          </>
        );
        const cls = "flex h-full flex-col rounded-l bg-surface p-6 shadow-edge";
        return (
          <li key={w.name}>
            {w.href ? (
              <Link
                href={w.href}
                className={cn(cls, "transition-shadow hover:shadow-edge-hover")}
              >
                {inner}
              </Link>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function SiteShots({
  sites,
}: {
  sites: { name: string; img: string; url?: string; host: string }[];
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {sites.map((s) => {
        const body = (
          <>
            <div className="flex items-center gap-1.5 border-b border-line bg-surface-2 px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-n-300" />
              <span className="h-2 w-2 rounded-full bg-n-300" />
              <span className="h-2 w-2 rounded-full bg-n-300" />
              <span className="ms-2 truncate text-[12px] text-text-3">
                {s.host}
              </span>
            </div>
            <div className="relative aspect-[1.56/1]">
              <Image
                src={s.img}
                alt={`${s.name} website`}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="font-[600]">{s.name}</span>
              {s.url ? <ArrowUpRight className="text-text-3" /> : null}
            </div>
          </>
        );
        const cls =
          "group block overflow-hidden rounded-l bg-surface shadow-edge";
        return (
          <li key={s.name}>
            {s.url ? (
              <a
                href={s.url}
                target="_blank"
                rel="noopener"
                className={cn(cls, "transition-shadow hover:shadow-edge-hover")}
              >
                {body}
              </a>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function BuiltFlows({
  flows,
}: {
  flows: {
    title: string;
    text: string;
    icon: string;
    stack: string[];
    client?: string;
  }[];
}) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {flows.map((f) => (
        <li
          key={f.title}
          className="flex flex-col rounded-l bg-surface p-6 shadow-edge"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-m bg-accent-soft text-accent-text">
              <StepIcon name={f.icon} size={20} />
            </span>
            {f.client ? (
              <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[12.5px] font-[560] text-text-2">
                For {f.client}
              </span>
            ) : null}
          </div>
          <h3 className="mt-4 text-h4 font-[600]">{f.title}</h3>
          <p className="mt-1.5 text-[14.5px] text-text-2 text-pretty">
            {f.text}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
            {f.stack.map((s) => (
              <span
                key={s}
                className="flex items-center gap-1.5 text-[13px] text-text-3"
              >
                {logoFor(s) || s === "AI" ? (
                  <BrandLogo
                    name={s}
                    size={16}
                    fallback="sparkle"
                    className="text-accent"
                  />
                ) : null}
                {s}
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

type Quote = { quote: string; name: string; role: string; logo?: string };

function Who({ q, light }: { q: Quote; light?: boolean }) {
  return (
    <figcaption className="mt-6 flex items-center gap-3">
      {q.logo ? (
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-1.5",
            light ? "bg-white" : "bg-surface-2",
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/about/logo-${q.logo}.webp`}
            alt=""
            className="max-h-full max-w-full object-contain"
            loading="lazy"
            decoding="async"
          />
        </span>
      ) : (
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[14px] font-[640]",
            light
              ? "bg-white/15 text-white"
              : "bg-accent-soft text-accent-text",
          )}
        >
          {q.name
            .split(" ")
            .map((x) => x[0])
            .join("")
            .slice(0, 2)}
        </span>
      )}
      <span>
        <b className="block font-[600]">{q.name}</b>
        <span
          className={cn(
            "block text-[13.5px]",
            light ? "text-white/75" : "text-text-3",
          )}
        >
          {q.role}
        </span>
      </span>
    </figcaption>
  );
}

export function Testimonials({
  lead,
  quotes,
}: {
  lead: Quote;
  quotes: Quote[];
}) {
  return (
    <div className="grid gap-4">
      <figure className="grid gap-6 rounded-xl bg-accent p-8 text-white shadow-edge md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:p-10">
        <blockquote className="max-w-[34em] text-[clamp(1.3rem,2.2vw,1.7rem)] leading-snug font-[560] [font-stretch:92%] text-balance">
          “{lead.quote}”
        </blockquote>
        <Who q={lead} light />
      </figure>
      <div className="grid gap-4 md:grid-cols-3">
        {quotes.map((q) => (
          <figure
            key={q.name}
            className="flex flex-col justify-between rounded-l bg-surface p-6 shadow-edge"
          >
            <blockquote className="text-[15.5px] text-n-800 text-pretty">
              “{q.quote}”
            </blockquote>
            <Who q={q} />
          </figure>
        ))}
      </div>
    </div>
  );
}
