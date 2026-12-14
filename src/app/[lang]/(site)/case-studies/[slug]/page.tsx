import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { CtaBand, Faq, FeaturedList, PageMeta, PageOpening, Section } from "@/components/blocks";
import { SourcesList } from "@/components/mdx";
import { ResultsCard, ResultsTable } from "@/components/site/Results";
import { MdxBody } from "@/content/mdx";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { card, crumbsFor, entryMetadata, entryOr404, label, linked, reviewerOf, slugParams } from "@/site/entry";
import { MARKET_LABEL } from "@/site/labels";

export const dynamicParams = false;
export const generateStaticParams = slugParams("case-studies");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("case-studies", (await params).slug);
  return e ? entryMetadata(e) : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const e = entryOr404("case-studies", (await params).slug);
  if (!e) notFound();
  const d = e.data;
  const industry = linked("industries", [d.industry])[0];
  const useCases = linked("use-cases", d.useCases);
  const client = d.clientPermission === "named" ? d.client : `${industry ? label(industry) : "A"} business, ${MARKET_LABEL[d.market]}`;
  const facts: [string, ReactNode][] = [
    ["Client", client],
    ["Industry", industry ? <Link href={industry.url} className="text-accent-text hover:underline">{label(industry)}</Link> : d.industry],
    ["Market", MARKET_LABEL[d.market]],
    ["Period", d.period],
  ];

  return (
    <main id="main">
      <PageOpening
        crumbs={crumbsFor(e)}
        kicker={`Case study · ${industry ? label(industry) : d.industry} · ${MARKET_LABEL[d.market]}`}
        title={d.title}
        answer={d.answer}
        visual={<ResultsCard results={d.results} label="Before and after" />}
      />

      <Section id="glance">
        <dl className="grid gap-6 rounded-l bg-surface-2 p-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-label uppercase text-text-3 mono">{k}</dt>
              <dd className="mt-1 text-body font-[560]">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section>
        <article className="prose">
          <MdxBody entry={e} />
        </article>
      </Section>

      {d.results.length ? (
        <Section id="results" title="Results">
          <ResultsTable results={d.results} />
        </Section>
      ) : null}

      {d.testimonial ? (
        <Section>
          <figure className="max-w-[60ch] border-s-[3px] border-accent ps-6">
            <blockquote className="text-h3 font-[500] [font-stretch:92%] text-pretty">“{d.testimonial.quote}”</blockquote>
            <figcaption className="mt-4 text-small text-text-2">
              <span className="font-[600] text-text">{d.testimonial.name}</span>, {d.testimonial.role}
            </figcaption>
          </figure>
        </Section>
      ) : null}

      <Section id="built" title="What we built">
        <FeaturedList items={useCases.map((u) => card(u, "Use case"))} similarLabel="Also built" />
      </Section>

      {d.faqs.length ? (
        <Section id="faq" title="Questions">
          <Faq items={d.faqs} />
        </Section>
      ) : null}
      {d.sources.length ? (
        <Section>
          <div className="max-w-[68ch]">
            <SourcesList sources={d.sources} />
          </div>
        </Section>
      ) : null}

      <CtaBand title="Want results like these?" text="Start with a free audit of how you reply, follow up and book today. You get the three fixes worth doing first and a fixed quote." />
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
