import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, Container, Faq, PageMeta, Section, btnPrimary } from "@/components/blocks";
import { ArrowUpRight } from "@/components/icons";
import { TemplateList } from "@/components/tools/TemplateList";
import { TOOL_COMPONENTS } from "@/components/tools/registry";
import { MdxBody } from "@/content/mdx";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { crumbsFor, entryMetadata, entryOr404, label, linked, reviewerOf, slugParams } from "@/site/entry";

export const dynamicParams = false;
export const generateStaticParams = slugParams("tools");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("tools", (await params).slug);
  return e ? entryMetadata(e) : {};
}

export default async function ToolPage({ params }: Props) {
  const e = entryOr404("tools", (await params).slug);
  if (!e) notFound();
  const d = e.data;
  const Tool = d.toolType === "interactive" ? TOOL_COMPONENTS[d.component ?? ""] : undefined;
  if (d.toolType === "interactive" && !Tool) throw new Error(`content/tools/${e.slug}: no tool component named "${d.component}" in src/components/tools/registry.tsx`);
  const next = linked("use-cases", [d.leadsTo])[0];

  return (
    <main id="main">
      <Container className="pt-10 md:pt-14">
        <Breadcrumbs items={crumbsFor(e)} />
        <p className="mt-8 text-label uppercase text-accent-text mono">Free tool · no sign-up</p>
        <h1 className="mt-3 max-w-[22em] text-h1 font-[640] [font-stretch:85%] text-balance">{d.title}</h1>
        <p className="mt-4 max-w-[65ch] text-lead text-n-800 text-pretty">{d.answer}</p>
        <div className="mt-8">
          {Tool ? <Tool /> : null}
          {d.toolType === "templates" && d.templates ? <TemplateList items={d.templates} /> : null}
          {d.toolType === "external" && d.externalUrl ? (
            <a href={d.externalUrl} className={btnPrimary}>
              {d.openLabel ?? `Open ${d.title}`} <ArrowUpRight />
            </a>
          ) : null}
        </div>
      </Container>

      <Section id="how" title="How to use it">
        <ol className="max-w-[65ch]">
          {d.howTo.map((h, i) => (
            <li key={h} className="grid grid-cols-[40px_1fr] gap-3 border-t border-line py-4 last:border-b">
              <span className="text-[12px] text-accent-text mono">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-body">{h}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <article className="prose">
          <MdxBody entry={e} />
        </article>
      </Section>

      {next ? (
        <Section id="automate">
          <div className="grid items-center gap-6 rounded-xl bg-surface-2 p-8 shadow-[inset_0_0_0_1px_var(--color-n-200)] md:grid-cols-[1fr_auto] md:p-10">
            <div>
              <p className="text-label uppercase text-text-3 mono">Want this done for you?</p>
              <h2 className="mt-2 text-h3 font-[620] [font-stretch:90%]">{label(next)}</h2>
              <p className="mt-2 max-w-[40em] text-body text-text-2">{next.data.problem}</p>
            </div>
            <Link href={next.url} className={btnPrimary}>
              See how it works
            </Link>
          </div>
        </Section>
      ) : null}

      <Section id="faq" title="Questions">
        <Faq items={d.faqs} />
      </Section>
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
