import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ArrowRight } from "@/components/icons";
import { cn } from "@/lib/cn";

export type Crumb = { href: string; label: string };
export type CardItem = { href: string; title: string; text?: string; kicker?: string; image?: string; kpis?: { value: string; label: string }[] };

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-site px-5 sm:px-8 xl:px-12", className)}>{children}</div>;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-text-3">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 ? <span aria-hidden="true" className="text-n-400">›</span> : null}
              {last ? (
                <span aria-current="page" className="text-text">
                  {c.label}
                </span>
              ) : (
                <Link href={c.href} className="hover:text-text">
                  {c.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export const btnPrimary =
  "inline-flex h-[46px] items-center rounded-m bg-accent px-5 text-[15.5px] font-[560] text-white shadow-[inset_0_1px_0_oklch(1_0_0/0.18),0_1px_2px_oklch(0.3_0.05_228/0.25)] transition-[transform,background-color] hover:bg-accent-hover active:scale-[.97]";
export const btnSecondary =
  "inline-flex h-[46px] items-center rounded-m bg-surface px-5 text-[15.5px] font-[560] shadow-edge transition-[transform,box-shadow] hover:shadow-edge-hover active:scale-[.97]";
export const linkArrow = "group inline-flex items-center gap-1.5 text-[14.5px] font-[560] text-accent-text hover:underline underline-offset-4";
export const arrowIcon = "transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5";

export function PageOpening({
  crumbs,
  kicker,
  title,
  answer,
  audit = "/audit",
  secondary,
  visual,
  align = "center",
  actions,
  below,
  children,
}: {
  actions?: ReactNode;
  below?: ReactNode;
  align?: "center" | "start" | "stretch";
  crumbs?: Crumb[];
  kicker?: string;
  title: string;
  answer?: string;
  audit?: string | null;
  secondary?: { href: string; label: string };
  visual?: ReactNode;
  children?: ReactNode;
}) {
  const text = (
    <>
      {kicker ? <p className="mt-8 text-label uppercase text-accent-text mono">{kicker}</p> : null}
      <h1 className={cn("max-w-[18em] text-h1 font-[640] [font-stretch:85%] text-balance", kicker ? "mt-3" : "mt-8")}>{title}</h1>
      {answer ? (
        <p className="mt-5 max-w-[65ch] border-s-[3px] border-accent ps-4 text-lead text-n-800 text-pretty">{answer}</p>
      ) : null}
      {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
      {!actions && (audit || secondary) ? (
        <div className="mt-7 flex flex-wrap gap-3">
          {audit ? (
            <Link href={audit} className={btnPrimary}>
              Get a free audit
            </Link>
          ) : null}
          {secondary ? (
            <Link href={secondary.href} className={btnSecondary}>
              {secondary.label}
            </Link>
          ) : null}
        </div>
      ) : null}
      {below}
    </>
  );
  return (
    <Container className="pt-10 md:pt-14">
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      {visual ? (
        <div className={cn("grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-16", align === "start" ? "items-start" : align === "stretch" ? "items-stretch" : "items-center")}>
          <div>{text}</div>
          <div className={cn("lg:mt-8", align === "stretch" && "flex flex-col")}>{visual}</div>
        </div>
      ) : (
        text
      )}
      {children}
    </Container>
  );
}

export function Section({
  id,
  title,
  intro,
  link,
  children,
  className,
}: {
  id?: string;
  title?: string;
  intro?: string;
  link?: { href: string; label: string };
  children: ReactNode;
  className?: string;
}) {
  const hid = id ? `${id}-h` : undefined;
  return (
    <section id={id} aria-labelledby={title ? hid : undefined} className={cn("scroll-mt-24 pt-16", className)}>
      <Container>
        {title ? (
          <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 id={hid} className="max-w-[20em] text-h2 font-[620] [font-stretch:88%] text-balance">
                {title}
              </h2>
              {intro ? <p className="mt-2.5 max-w-[30em] text-body text-text-2">{intro}</p> : null}
            </div>
            {link ? (
              <Link href={link.href} className={cn(linkArrow, "whitespace-nowrap")}>
                {link.label} <ArrowRight className={arrowIcon} />
              </Link>
            ) : null}
          </div>
        ) : null}
        {children}
      </Container>
    </section>
  );
}

function PhotoCard({ item, className, eager }: { item: CardItem & { image: string }; className?: string; eager?: boolean }) {
  return (
    <Link href={item.href} className={cn("group relative isolate flex min-h-[260px] flex-col justify-end overflow-hidden rounded-l p-[22px] text-white shadow-edge", className)}>
      <Image src={item.image} alt="" fill loading={eager ? "eager" : undefined} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
      <span className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,oklch(0.18_0.02_228/0.92)_0%,oklch(0.18_0.02_228/0.62)_45%,oklch(0.18_0.02_228/0.05)_100%)]" aria-hidden="true" />
      {item.kicker ? <p className="text-label uppercase text-white/75 mono">{item.kicker}</p> : null}
      <h3 className="mt-2.5 text-h4 font-[600] [font-stretch:92%]">{item.title}</h3>
      {item.text ? <p className="mt-1.5 line-clamp-3 text-[15px] text-white/85">{item.text}</p> : null}
      <span className="mt-3 flex items-center gap-1.5 text-[14px] font-[560] text-white">
        Read more <ArrowRight className={cn(arrowIcon, "transition-transform group-hover:translate-x-0.5")} />
      </span>
    </Link>
  );
}

export function Card({ item, className, eager }: { item: CardItem; className?: string; eager?: boolean }) {
  if (item.image) return <PhotoCard item={{ ...item, image: item.image }} className={className} eager={eager} />;
  return (
    <Link
      href={item.href}
      className={cn(
        "group block rounded-l bg-surface p-[22px] shadow-edge transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-edge-hover",
        className,
      )}
    >
      {item.kicker ? <p className="text-label uppercase text-text-3 mono">{item.kicker}</p> : null}
      <h3 className="mt-2.5 text-h4 font-[600] [font-stretch:92%]">{item.title}</h3>
      {item.text ? <p className="mt-1.5 line-clamp-3 text-[15px] text-text-2">{item.text}</p> : null}
    </Link>
  );
}

export function FeaturedList({ items, similarLabel = "Similar", eager }: { items: CardItem[]; similarLabel?: string; eager?: boolean }) {
  if (!items.length) return null;
  const [first, ...rest] = items;
  return (
    <>
      <Link
        href={first.href}
        className="group grid overflow-hidden rounded-xl bg-surface shadow-edge transition-shadow hover:shadow-edge-hover md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
      >
        {first.image ? (
          <div className="relative isolate flex min-h-[260px] flex-col justify-end overflow-hidden p-8 text-white md:min-h-[340px]">
            <Image src={first.image} alt="" fill loading={eager ? "eager" : undefined} sizes="(min-width: 768px) 55vw, 100vw" className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
            <span className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,oklch(0.18_0.02_228/0.9)_0%,oklch(0.18_0.02_228/0.45)_50%,oklch(0.18_0.02_228/0)_100%)]" aria-hidden="true" />
            {first.kicker ? <p className="text-label uppercase text-white/75 mono">{first.kicker}</p> : null}
            <h3 className="mt-3 max-w-[16em] text-[30px] leading-[1.1] font-[620] tracking-[-0.02em] [font-stretch:88%]">{first.title}</h3>
          </div>
        ) : (
          <div className="flex min-h-[220px] flex-col justify-end bg-surface-2 p-8 md:min-h-[280px]">
            {first.kicker ? <p className="text-label uppercase text-accent-text mono">{first.kicker}</p> : null}
            <h3 className="mt-3 max-w-[16em] text-[26px] leading-[1.15] font-[620] tracking-[-0.02em] [font-stretch:88%]">{first.title}</h3>
          </div>
        )}
        <div className="flex flex-col gap-3 p-8">
          {first.text ? <p className="text-body text-text-2">{first.text}</p> : null}
          {first.kpis?.length ? (
            <dl className="flex flex-wrap gap-6">
              {first.kpis.map((k) => (
                <div key={k.label}>
                  <dt className="sr-only">{k.label}</dt>
                  <dd className="text-[22px] font-[500] tracking-[-0.02em] mono">{k.value}</dd>
                  <dd className="text-[13px] text-text-3">{k.label}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <span className={cn(linkArrow, "mt-auto")}>Read more <ArrowRight className={arrowIcon} /></span>
        </div>
      </Link>
      {rest.length ? (
        <>
          <p className="mt-7 mb-3.5 flex items-center gap-3 text-label uppercase text-text-3 mono after:h-px after:flex-1 after:bg-line">{similarLabel}</p>
          <div className={cn("grid gap-4 sm:grid-cols-2", rest.length % 2 === 0 && rest.length < 6 ? "" : "lg:grid-cols-3")}>
            {rest.map((it) => (
              <Card key={it.href} item={it.image ? { ...it, text: undefined, kicker: undefined } : it} />
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  if (!items.length) return null;
  return (
    <div>
      {items.map((f) => (
        <details key={f.q} className="group border-t border-line last:border-b">
          <summary className="flex cursor-pointer list-none justify-between gap-5 py-[18px] text-[17px] font-[560] tracking-[-0.01em] [&::-webkit-details-marker]:hidden">
            {f.q}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="mt-1 shrink-0 text-text-3 transition-transform group-open:rotate-180">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <p className="max-w-[65ch] pb-[18px] text-body text-text-2">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand({
  title = "Find out where your enquiries leak.",
  text = "A free 20-minute audit of how you reply, follow up and book today, with the three fixes worth doing first.",
  href = "/audit",
  label = "Get a free audit",
}: {
  title?: string;
  text?: string;
  href?: string;
  label?: string;
}) {
  return (
    <Section>
      <div className="grid items-center gap-7 rounded-xl bg-surface-2 p-8 shadow-[inset_0_0_0_1px_var(--color-n-200)] md:grid-cols-[1fr_auto] md:p-11">
        <div>
          <h2 className="max-w-[18em] text-h2 font-[620] [font-stretch:88%] text-balance">{title}</h2>
          <p className="mt-3 max-w-[34em] text-body text-text-2">{text}</p>
        </div>
        <Link href={href} className={btnPrimary}>
          {label}
        </Link>
      </div>
    </Section>
  );
}

export function RelatedLinks({ groups }: { groups: { title: string; links: Crumb[] }[] }) {
  const filled = groups.filter((g) => g.links.length);
  if (!filled.length) return null;
  return (
    <Section>
      <div className="grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-3">
        {filled.map((g) => (
          <div key={g.title}>
            <h2 className="mb-3 text-label uppercase text-text-3 mono">{g.title}</h2>
            <ul className="grid gap-2">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-body text-text-2 hover:text-text">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso}T00:00:00Z`));

export function PageMeta({ updated, reviewer }: { updated: string; reviewer?: { name: string; href: string } }) {
  return (
    <Container>
      <p className="mt-16 flex flex-wrap gap-x-[18px] gap-y-1.5 border-t border-line pt-4 text-[13px] text-text-3">
        <span>
          Last reviewed <time dateTime={updated}>{formatDate(updated)}</time>
          {reviewer ? (
            <>
              {" "}
              by{" "}
              <Link href={reviewer.href} className="text-text-2 hover:text-text">
                {reviewer.name}
              </Link>
            </>
          ) : null}
        </span>
      </p>
    </Container>
  );
}

export type Integration = { name: string; logo?: string };

export function WorksWith({ groups, allHref }: { groups: { title: string; items: Integration[] }[]; allHref?: string }) {
  return (
    <>
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((g) => (
          <div key={g.title}>
            <h3 className="mb-3 text-label uppercase text-text-3 mono">{g.title}</h3>
            <ul className="grid gap-2">
              {g.items.map((it) => (
                <li key={it.name} className="flex h-11 items-center gap-2.5 rounded-m bg-surface px-3 text-[14.5px] font-[520] shadow-edge">
                  {it.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.logo} alt="" width={22} height={22} className="h-[22px] w-[22px] shrink-0 object-contain" />
                  ) : (
                    <BrandLogo name={it.name} size={22} className="shrink-0" />
                  )}
                  {it.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {allHref ? (
        <Link href={allHref} className={cn(linkArrow, "mt-6")}>
          All integrations <ArrowRight className={arrowIcon} />
        </Link>
      ) : null}
    </>
  );
}
