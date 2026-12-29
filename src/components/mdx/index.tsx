import Link from "next/link";
import { Children, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { getData } from "@/content/data";
import type { Entry } from "@/content/load";
import type { Page } from "@/content/schema";
import { btnPrimary } from "@/components/blocks";
import { CurrencySwitch } from "@/components/site/CurrencySwitch";
import { Price } from "@/components/site/Price";
import { TOOL_COMPONENTS } from "@/components/tools/registry";
import { WorkflowLine } from "@/components/flow/WorkflowLine";
import { StepsViewer } from "./StepsViewer";
import { VideoEmbed } from "./VideoEmbed";
import { headingId, textOf } from "@/site/headings";
import { ChartBlock, ComparisonBlock } from "@/components/blog/visuals";
import type { Blog } from "@/content/schema";

type Kids = { children?: ReactNode };
type Step = { trigger: string } | { action: string };

export { WorkflowLine };

export function mdxComponents(entry: Entry) {
  const d = entry.data as Partial<Page> & { workflow?: Step[] };
  const sources = d.sources ?? [];

  return {
    a: ({ href = "", children, ...rest }: ComponentProps<"a">) => {
      const external = /^https?:\/\//.test(href) && !href.startsWith("https://innovgeist.com");
      if (!external && href.startsWith("/"))
        return (
          <Link href={href} {...rest}>
            {children}
          </Link>
        );
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})} {...rest}>
          {children}
          {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
        </a>
      );
    },
    table: (props: ComponentProps<"table">) => (
      <div className="table-wrap">
        <table {...props} />
      </div>
    ),
    Chart: ({ id }: { id: string }) => {
      const c = ((d as Partial<Blog>).charts ?? []).find((x) => x.id === id);
      return c ? <ChartBlock chart={c} sources={sources} /> : null;
    },
    Comparison: ({ id }: { id: string }) => {
      const c = ((d as Partial<Blog>).comparisons ?? []).find((x) => x.id === id);
      return c ? <ComparisonBlock table={c} sources={sources} /> : null;
    },
    h2: ({ children, ...rest }: ComponentProps<"h2">) => (
      <h2 id={headingId(textOf(children))} className="scroll-mt-24" {...rest}>
        {children}
      </h2>
    ),
    h3: ({ children, ...rest }: ComponentProps<"h3">) => (
      <h3 id={headingId(textOf(children))} className="scroll-mt-24" {...rest}>
        {children}
      </h3>
    ),
    Answer: () => (d.answer ? <p className="border-s-[3px] border-accent ps-4 text-lead text-n-800">{d.answer}</p> : null),
    Workflow: () => (d.workflow?.length ? <WorkflowLine steps={d.workflow} /> : null),
    Steps: ({ children }: Kids) => {
      const items = Children.toArray(children).filter(isValidElement) as ReactElement<{ title?: string; children?: ReactNode }>[];
      const steps = items.filter((c) => typeof c.props.title === "string").map((c) => ({ title: c.props.title as string, body: c.props.children }));
      return steps.length ? <StepsViewer steps={steps} /> : <div className="steps">{children}</div>;
    },
    Step: ({ children }: Kids & { title: string }) => <>{children}</>,
    Video: () => (d.video ? <VideoEmbed video={d.video} /> : null),
    PriceTable: ({ plan }: { plan: string }) => {
      const p = getData("pricing").plans.find((x) => x.id === plan);
      if (!p) return null;
      return (
        <div className="not-prose my-8 rounded-l bg-surface p-6 shadow-edge">
          <div className="flex items-center justify-between gap-3">
            <p className="text-label uppercase text-text-3 mono">{p.name}</p>
            {p.free ? null : <CurrencySwitch />}
          </div>
          <p className="mt-2 text-h3 font-[620]">{p.free ? "Free" : <Price amounts={p.setup} />}</p>
          {p.monthly ? (
            <p className="mt-1 text-small text-text-2">
              then <Price amounts={p.monthly} suffix="/month" />
            </p>
          ) : null}
          <p className="mt-3 text-small text-text-2">{p.summary}</p>
        </div>
      );
    },
    Compare: ({ children }: Kids) => <div className="compare not-prose my-8 overflow-x-auto rounded-l bg-surface shadow-edge">{children}</div>,
    Callout: ({ type, children }: Kids & { type: "note" | "warning" }) => (
      <aside role="note" className={`not-prose my-7 rounded-m px-5 py-4 text-small [&_p]:my-0 ${type === "warning" ? "bg-warn-bg text-n-800" : "bg-accent-soft text-n-800"}`}>
        <p className="mb-1 text-label uppercase mono">{type === "warning" ? "Watch out" : "Note"}</p>
        {children}
      </aside>
    ),
    Source: ({ id }: { id: string }) => {
      const s = sources[Number(id) - 1];
      return s ? (
        <sup className="ms-0.5">
          <a href={`#source-${id}`} aria-label={`Source ${id}: ${s.title}`} className="relative text-[0.75em] text-accent-text no-underline mono after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-['']">
            [{id}]
          </a>
        </sup>
      ) : null;
    },
    Stat: ({ value, unit, source }: { value: string; unit?: string; source: string }) => (
      <span className="whitespace-nowrap font-[560]">
        <span className="mono">{value}</span>
        {unit ? <span className="ms-0.5 text-text-2">{unit}</span> : null}
        <sup className="ms-0.5">
          <a href={`#source-${source}`} aria-label={`Source ${source}`} className="relative text-[0.75em] font-normal text-accent-text no-underline mono after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-['']">
            [{source}]
          </a>
        </sup>
      </span>
    ),
    CTA: ({ to }: { to: "audit" | "pricing" | "tool" }) => {
      const map = { audit: ["/audit", "Get a free audit"], pricing: ["/pricing", "See pricing"], tool: ["/free-tools", "Try our free tools"] } as const;
      const [href, label] = map[to];
      return (
        <p className="not-prose my-8">
          <Link href={href} className={btnPrimary}>
            {label}
          </Link>
        </p>
      );
    },
    ToolEmbed: ({ name }: { name: string }) => {
      if (entry.collection === "tools" && (entry.data as { component?: string }).component === name) return null;
      const Tool = TOOL_COMPONENTS[name];
      return Tool ? (
        <div className="not-prose my-8">
          <Tool />
        </div>
      ) : null;
    },
  };
}

export function SourcesList({ sources, bare = false }: { sources: { title: string; url: string; publisher: string; date: string }[]; bare?: boolean }) {
  if (!sources.length) return null;
  return (
    <section aria-labelledby={bare ? undefined : "sources-h"} aria-label={bare ? "Sources" : undefined} className={bare ? "" : "mt-12 border-t border-line pt-6"}>
      {bare ? null : (
        <h2 id="sources-h" className="text-label uppercase text-text-3 mono">
          Sources
        </h2>
      )}
      <ol className="mt-3 grid gap-2 text-small text-text-2">
        {sources.map((s, i) => (
          <li key={s.url} id={`source-${i + 1}`} className="scroll-mt-24">
            <span className="mono text-text-3">[{i + 1}]</span>{" "}
            <a href={s.url} target="_blank" rel="noopener" className="text-accent-text hover:underline">
              {s.title}
            </a>
            <span className="text-text-3">
              {" "}
              · {s.publisher} · {s.date}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
