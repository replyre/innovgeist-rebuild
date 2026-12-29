import type { CSSProperties } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";
import type { Blog } from "@/content/schema";

type Src = { title: string; url: string; publisher: string };
type Bars = Extract<NonNullable<Blog["hero"]>, { type: "bars" }>;
type Chart = Blog["charts"][number];
type Comparison = Blog["comparisons"][number];

const SERIES = ["bg-accent", "bg-n-700", "bg-a-300", "bg-n-400", "bg-a-500"];

function SourceLine({ ids, sources }: { ids: number[]; sources: Src[] }) {
  const list = ids.map((i) => ({ i, s: sources[i - 1] })).filter((x) => x.s);
  if (!list.length) return null;
  return (
    <p className="text-[12.5px] text-text-3">
      Source{list.length > 1 ? "s" : ""}:{" "}
      {list.map(({ i, s }, n) => (
        <span key={i}>
          {n ? ", " : ""}
          <a href={`#source-${i}`} className="hover:text-accent-text">
            {s.publisher}
          </a>
        </span>
      ))}
    </p>
  );
}

function Label({ name, logo }: { name: string; logo?: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      {logo ? <BrandLogo name={logo} size={18} fallback="bolt" className="text-accent" /> : null}
      <span className="truncate">{name}</span>
    </span>
  );
}

const grow = (w: number, delay = 0) => ({ "--w": `${Math.max(w, 1.5)}%`, animationDelay: `${delay}ms` }) as CSSProperties;

export function HeroBars({ hero, sources }: { hero: Bars; sources: Src[] }) {
  const max = hero.max ?? (Math.max(...hero.rows.map((r) => r.value)) || 1);
  return (
    <figure className="rounded-xl bg-surface p-6 shadow-lift md:p-7">
      <figcaption className="text-h4 font-[620] [font-stretch:92%]">{hero.title}</figcaption>
      <ul className="mt-6 grid gap-5">
        {hero.rows.map((r, i) => (
          <li key={r.label} className="grid gap-2">
            <div className="flex items-center justify-between gap-3 text-[14.5px]">
              <span className="font-[560]">
                <Label name={r.label} logo={r.logo} />
              </span>
              <span className="shrink-0 text-text-2 mono">{r.display}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-surface-2">
              <div className={cn("bar-grow h-full rounded-full", SERIES[i])} style={grow((r.value / max) * 100, i * 140)} />
            </div>
          </li>
        ))}
      </ul>
      {hero.note ? <p className="mt-6 text-small text-text-2">{hero.note}</p> : null}
      <div className="mt-3">
        <SourceLine ids={hero.sources} sources={sources} />
      </div>
    </figure>
  );
}

export function HtmlHero({ src, title, ratio }: { src: string; title: string; ratio: string }) {
  return (
    <div className="overflow-hidden rounded-xl bg-surface shadow-lift" style={{ aspectRatio: ratio }}>
      <iframe src={src} title={title} sandbox="allow-scripts" loading="eager" referrerPolicy="no-referrer" className="h-full w-full border-0" />
    </div>
  );
}

export function ChartBlock({ chart, sources }: { chart: Chart; sources: Src[] }) {
  const max = Math.max(...chart.groups.flatMap((g) => g.values)) || 1;
  return (
    <figure className="not-prose my-9 rounded-l bg-surface p-6 shadow-edge">
      <figcaption className="text-[17px] font-[620]">{chart.title}</figcaption>
      {chart.series.length > 1 ? (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-text-2">
          {chart.series.map((s, i) => (
            <li key={s.label} className="inline-flex items-center gap-2">
              <span className={cn("size-2.5 rounded-full", SERIES[i])} />
              <Label name={s.label} logo={s.logo} />
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-6 grid gap-6">
        {chart.groups.map((g, gi) => (
          <div key={g.label} className="grid gap-2">
            <p className="text-[13.5px] font-[600]">{g.label}</p>
            {g.values.map((v, i) => (
              <div key={chart.series[i].label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[110px_minmax(0,1fr)_auto]">
                <span className="hidden truncate text-[13px] text-text-2 sm:block">{chart.series[i].label}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                  <div className={cn("bar-grow h-full rounded-full", SERIES[i])} style={grow((v / max) * 100, gi * 120 + i * 60)} />
                </div>
                <span className="min-w-[7ch] text-end text-[13px] text-text-2 mono">{g.display?.[i] ?? v.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      {chart.note ? <p className="mt-6 text-small text-text-2">{chart.note}</p> : null}
      <div className="mt-2">
        <SourceLine ids={chart.sources} sources={sources} />
      </div>
    </figure>
  );
}

export function ComparisonBlock({ table, sources }: { table: Comparison; sources: Src[] }) {
  return (
    <figure className="not-prose my-9">
      <div className="overflow-x-auto rounded-l bg-surface shadow-edge">
        <table className="w-full min-w-[560px] border-collapse text-[14.5px]">
          <thead>
            <tr>
              <th scope="col" className="sticky start-0 z-10 bg-surface-2 px-4 py-3.5 text-start text-[13px] font-[600] text-text-2">
                <span className="sr-only">Compared on</span>
              </th>
              {table.columns.map((c) => (
                <th key={c.name} scope="col" className="bg-surface-2 px-4 py-3.5 text-start text-[15px] font-[620]">
                  <Label name={c.name} logo={c.logo} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r.label} className="border-t border-line">
                <th scope="row" className="sticky start-0 z-10 w-[24%] bg-surface px-4 py-3.5 text-start align-top text-[13.5px] font-[600] text-text-2">
                  {r.label}
                </th>
                {r.cells.map((cell, i) => (
                  <td key={i} className={cn("px-4 py-3.5 align-top", r.best === i && "bg-ok-bg/60")}>
                    {cell}
                    {r.best === i ? (
                      <span className="ms-2 inline-flex items-center rounded-full bg-ok-bg px-2 py-0.5 text-[11.5px] font-[600] whitespace-nowrap text-ok">{r.bestLabel ?? "Best"}</span>
                    ) : null}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note || table.sources.length ? (
        <figcaption className="mt-3 grid gap-1">
          {table.note ? <p className="text-small text-text-2">{table.note}</p> : null}
          <SourceLine ids={table.sources} sources={sources} />
        </figcaption>
      ) : null}
    </figure>
  );
}
