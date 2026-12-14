import "server-only";
import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { arrowIcon, btnSecondary, formatDate, linkArrow } from "@/components/blocks";
import { ArrowRight } from "@/components/icons";
import { getEntry, type Entry } from "@/content/load";
import { cn } from "@/lib/cn";

const photoExists = (src: string) => fs.existsSync(path.join(process.cwd(), "public", src));

export function Avatar({ person, size = 40 }: { person: Entry<"people">; size?: number }) {
  const p = person.data;
  if (photoExists(p.photo)) {
    return <Image src={p.photo} alt={p.photoAlt} width={size} height={size} className="shrink-0 rounded-full object-cover" />;
  }
  const initials = p.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <span aria-hidden="true" style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-accent-soft text-[13px] font-[600] text-accent-text">
      {initials}
    </span>
  );
}

export function Byline({ author, reviewer, published, updated, minutes }: { author?: Entry<"people">; reviewer?: Entry<"people">; published: string; updated: string; minutes: number }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-small text-text-2">
      {author ? (
        <span className="flex items-center gap-2.5">
          <Avatar person={author} size={32} />
          <span>
            By{" "}
            <Link href={author.url} className="font-[560] text-text hover:underline">
              {author.data.name}
            </Link>
          </span>
        </span>
      ) : null}
      {reviewer && reviewer.slug !== author?.slug ? (
        <span>
          Reviewed by{" "}
          <Link href={reviewer.url} className="text-text hover:underline">
            {reviewer.data.name}
          </Link>
        </span>
      ) : null}
      <span>
        {updated !== published ? "Updated " : "Published "}
        <time dateTime={updated}>{formatDate(updated)}</time>
      </span>
      <span>{minutes} min read</span>
    </div>
  );
}

export function Toc({ items, extra = [] }: { items: { id: string; text: string }[]; extra?: { id: string; text: string }[] }) {
  const all = [...items, ...extra];
  if (all.length < 3) return null;
  return (
    <nav aria-labelledby="toc-h" className="text-small">
      <h2 id="toc-h" className="text-label uppercase text-text-3 mono">
        On this page
      </h2>
      <ol className="mt-3 grid gap-1 border-s border-line">
        {all.map((h) => (
          <li key={h.id}>
            <a href={`#${h.id}`} className="-ms-px block border-s border-transparent py-1 ps-3.5 text-text-2 hover:border-accent hover:text-text">
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function MoneyBand({ page }: { page: Entry<"industries"> | Entry<"use-cases"> }) {
  const d = page.data;
  const name = "industryName" in d ? `${d.industryName} automation` : d.title;
  return (
    <aside className="my-10 flex flex-wrap items-center justify-between gap-5 rounded-l bg-accent-soft p-6">
      <div className="max-w-[40ch]">
        <p className="text-label uppercase text-accent-text mono">Want this set up?</p>
        <p className="mt-1.5 text-body text-n-800">{d.description}</p>
      </div>
      <Link href={page.url} className={linkArrow}>
        See {name} <ArrowRight className={arrowIcon} />
      </Link>
    </aside>
  );
}

export function AuthorBox({ person }: { person: Entry<"people"> }) {
  const p = person.data;
  const short = p.description ?? p.bio.split(/(?<=\.)\s/).slice(0, 2).join(" ");
  return (
    <section aria-label="About the author" className="mt-12 flex flex-col gap-4 rounded-l bg-surface p-6 shadow-edge sm:flex-row">
      <Avatar person={person} size={56} />
      <div>
        <p className="text-label uppercase text-text-3 mono">Written by</p>
        <p className="mt-1 text-h4 font-[600]">
          <Link href={person.url} className="hover:underline">
            {p.name}
          </Link>
          <span className="ms-2 text-small font-normal text-text-3">{p.role}</span>
        </p>
        <p className="mt-2 text-body text-text-2">{short}</p>
        {p.expertise.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {p.expertise.map((x) => (
              <li key={x} className="inline-flex h-7 items-center rounded-m bg-surface-2 px-2.5 text-[13px] text-text-2">
                {x}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

export function TagChips({ tags, active }: { tags: { href: string; label: string }[]; active?: string }) {
  if (!tags.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((t) => (
        <li key={t.href}>
          <Link
            href={t.href}
            aria-current={active === t.href ? "page" : undefined}
            className={cn(btnSecondary, "h-9 px-3.5 text-small", active === t.href && "bg-text text-surface hover:bg-text")}
          >
            {t.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export const personOf = (slug?: string) => (slug ? getEntry("people", slug) : undefined);
