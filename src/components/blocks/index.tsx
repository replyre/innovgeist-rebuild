import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "@/components/icons";
import { cn } from "@/lib/cn";

export type Crumb = { href: string; label: string };
export type CardItem = { href: string; title: string; text?: string; kicker?: string; kpis?: { value: string; label: string }[] };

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
  children,
}: {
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
      {audit || secondary ? (
        <div className="mt-7 flex flex-wrap gap-3">
          {audit ? (
            <Link href={audit} className={btnPrimary}>
              Get a free lead-leak audit
            </Link>
          ) : null}
          {secondary ? (
            <Link href={secondary.href} className={btnSecondary}>
              {secondary.label}
            </Link>
          ) : null}
        </div>
      ) : null}
    </>
  );
  return (
    <Container className="pt-10 md:pt-14">
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      {visual ? (
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-16">
          <div>{text}</div>
          <div className="lg:mt-8">{visual}</div>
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

export function Card({ item, className }: { item: CardItem; className?: string }) {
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

export function FeaturedList({ items, similarLabel = "Similar" }: { items: CardItem[]; similarLabel?: string }) {
  if (!items.length) return null;
  const [first, ...rest] = items;
  return (
    <>
      <Link
        href={first.href}
        className="group grid overflow-hidden rounded-xl bg-surface shadow-edge transition-shadow hover:shadow-edge-hover md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
      >
        <div className="flex min-h-[220px] flex-col justify-end bg-surface-2 p-8 md:min-h-[280px]">
          {first.kicker ? <p className="text-label uppercase text-accent-text mono">{first.kicker}</p> : null}
          <h3 className="mt-3 max-w-[16em] text-[26px] leading-[1.15] font-[620] tracking-[-0.02em] [font-stretch:88%]">{first.title}</h3>
        </div>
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((it) => (
              <Card key={it.href} item={it} />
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
  label = "Get a free lead-leak audit",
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
                    <span aria-hidden="true" className="h-[22px] w-[22px] shrink-0 rounded-[6px] bg-surface-3 shadow-[inset_0_0_0_1px_var(--color-line-strong)]" />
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
