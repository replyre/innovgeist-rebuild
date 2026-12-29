import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { CtaBand, Faq, PageMeta, PageOpening, Section } from "@/components/blocks";
import { SourcesList } from "@/components/mdx";
import { CaseCard, CaseCover, CaseFacts, ResultStats } from "@/components/site/Cases";
import { MdxBody } from "@/content/mdx";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { caseItem, caseList, sectorOf } from "@/site/cases";
import { crumbsFor, entryMetadata, entryOr404, label, linked, reviewerOf, slugParams } from "@/site/entry";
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
  const industry = d.industry ? linked("industries", [d.industry])[0] : undefined;
  const sector = sectorOf(e);
  const useCases = linked("use-cases", d.useCases);
  const named = d.clientPermission === "named";
  const client = named ? d.client : `${sector || "A"} business, ${MARKET_LABEL[d.market]}`;
  const facts: [string, ReactNode][] = [
    ["Client", client],
    ["Industry", industry ? <Link href={industry.url} className="text-accent-text hover:underline">{label(industry)}</Link> : sector],
    ["Market", MARKET_LABEL[d.market]],
    ...(d.period ? [["Period", d.period] as [string, ReactNode]] : []),
  ];
  const others = caseList().filter((x) => x.slug !== e.slug).slice(0, 2).map(caseItem);

  return (
    <main id="main">
      <PageOpening
        crumbs={crumbsFor(e)}
        kicker={`Case study · ${sector} · ${MARKET_LABEL[d.market]}`}
        title={d.title}
        answer={d.answer}
        visual={<CaseCover logo={named ? d.logo : undefined} logoMark={d.logoMark} shot={d.shot} name={client} eager />}
      />

      {d.results.length ? (
        <Section id="results" title="The results">
          <ResultStats results={d.results} />
        </Section>
      ) : null}

      <Section id="story" title="The story">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
          <article className="prose min-w-0 [&>:first-child]:mt-0">
            <MdxBody entry={e} />
          </article>
          <CaseFacts rows={facts} stack={named ? d.stack : []} website={named ? d.website : undefined} built={useCases.map((u) => ({ href: u.url, label: label(u) }))} />
        </div>
      </Section>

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

      {others.length ? (
        <Section id="more" title="More case studies" link={{ href: "/case-studies", label: "All case studies" }}>
          <div className="grid gap-4 md:grid-cols-2">
            {others.map((o) => (
              <CaseCard key={o.href} item={o} />
            ))}
          </div>
        </Section>
      ) : null}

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
