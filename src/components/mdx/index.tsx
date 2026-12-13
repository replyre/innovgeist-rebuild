import type { ComponentProps, ReactNode } from "react";
import type { Entry } from "@/content/load";
import type { Page } from "@/content/schema";

type Kids = { children?: ReactNode };

export function mdxComponents(entry: Entry) {
  const d = entry.data as Partial<Page> & { workflow?: ({ trigger: string } | { action: string })[] };
  const sources = d.sources ?? [];

  return {
    a: ({ href = "", ...rest }: ComponentProps<"a">) => {
      const external = /^https?:\/\//.test(href) && !href.startsWith("https://innovgeist.com");
      return <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})} {...rest} />;
    },
    Answer: () => (d.answer ? <p>{d.answer}</p> : null),
    Workflow: () => (
      <ol>
        {(d.workflow ?? []).map((s, i) => (
          <li key={i}>{"trigger" in s ? s.trigger : s.action}</li>
        ))}
      </ol>
    ),
    Steps: ({ children }: Kids) => <div data-steps="">{children}</div>,
    Video: () => (d.video ? <p>Video: {d.video.title}</p> : null),
    PriceTable: ({ plan }: { plan: string }) => <div data-price-plan={plan} />,
    Compare: ({ children }: Kids) => <div data-compare="">{children}</div>,
    Callout: ({ type, children }: Kids & { type: "note" | "warning" }) => (
      <aside data-callout={type} role="note">
        {children}
      </aside>
    ),
    Source: ({ id }: { id: string }) => {
      const s = sources[Number(id) - 1];
      return s ? (
        <sup>
          <a href={`#source-${id}`} aria-label={`Source: ${s.title}`}>
            {id}
          </a>
        </sup>
      ) : null;
    },
    Stat: ({ value, unit, source }: { value: string; unit?: string; source: string }) => (
      <span data-stat="">
        {value}
        {unit ? <span>{unit}</span> : null}
        <sup>
          <a href={`#source-${source}`}>{source}</a>
        </sup>
      </span>
    ),
    CTA: ({ to }: { to: "audit" | "pricing" | "tool" }) => <a href={to === "audit" ? "/audit" : to === "pricing" ? "/pricing" : "/free-tools"}>{to}</a>,
    ToolEmbed: ({ name }: { name: string }) => <div data-tool={name} />,
  };
}
