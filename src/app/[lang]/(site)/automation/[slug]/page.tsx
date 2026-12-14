import { notFound } from "next/navigation";
import { CtaBand, Faq, FeaturedList, PageMeta, PageOpening, RelatedLinks, Section } from "@/components/blocks";
import { FlowRun } from "@/components/flow/FlowRun";
import { WorkflowLine } from "@/components/flow/WorkflowLine";
import { PricingTeaser, hasPrices } from "@/components/site/PricingTeaser";
import { SourcesList } from "@/components/mdx";
import { MdxBody } from "@/content/mdx";
import { POST_TYPE_LABEL, postsFor } from "@/site/blog";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { card, crumbsFor, entryMetadata, entryOr404, label, linked, reviewerOf, slugParams } from "@/site/entry";

export const dynamicParams = false;
export const generateStaticParams = slugParams("industries");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("industries", (await params).slug);
  return e ? entryMetadata(e) : {};
}

export default async function IndustryPage({ params }: Props) {
  const e = entryOr404("industries", (await params).slug);
  if (!e) notFound();
  const d = e.data;
  const guides = postsFor("industry", e.slug).slice(0, 4);
  const useCases = linked("use-cases", d.useCases);
  const tools = linked("tools", d.tools);
  const cases = linked("case-studies", d.caseStudies);
  const locations = linked("locations", d.locations);

  return (
    <main id="main">
      <PageOpening crumbs={crumbsFor(e)} kicker={d.industryName} title={d.title} answer={d.answer} visual={<FlowRun title={`${d.industryName}: enquiry to booking`} steps={d.workflow} stack={d.softwareWorksWith} />} />

      <Section id="problems" title={`Where ${d.industryName.toLowerCase()} lose enquiries`}>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {d.painPoints.map((p) => (
            <li key={p.title} className="rounded-l bg-surface p-[22px] shadow-edge">
              <h3 className="text-[17px] font-[600]">{p.title}</h3>
              <p className="mt-1.5 text-[15px] text-text-2">{p.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="workflow" title="What we automate" intro="One enquiry, start to finish, without anyone copying it between apps.">
        <WorkflowLine steps={d.workflow} />
      </Section>

      <Section id="use-cases" title="Automations for your business">
        <FeaturedList items={useCases.map((u) => card(u, "Use case"))} similarLabel="More automations" />
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-16">
          <article className="prose">
            <MdxBody entry={e} />
          </article>
          {d.softwareWorksWith.length ? (
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <h2 className="mb-3 text-label uppercase text-text-3 mono">Works with</h2>
              <ul className="flex flex-wrap gap-2">
                {d.softwareWorksWith.map((s) => (
                  <li key={s} className="inline-flex h-8 items-center rounded-m bg-surface px-3 text-small shadow-edge">
                    {s}
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </Section>

      {d.compliance.length ? (
        <Section id="rules" title="Local rules we build around">
          <ul className="grid gap-3">
            {d.compliance.map((c) => (
              <li key={c.note} className="rounded-m bg-surface-2 p-4 text-small">
                <span className="me-2 text-label uppercase text-text-3 mono">{c.market}</span>
                {c.note}{" "}
                <a href={c.sourceUrl} target="_blank" rel="noopener" className="text-accent-text hover:underline">
                  Source
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {hasPrices() ? (
        <Section id="pricing" title="Pricing">
          <PricingTeaser />
        </Section>
      ) : null}

      {cases.length ? (
        <Section id="results" title="Results for real clients">
          <FeaturedList items={cases.map((c) => card(c, "Case study"))} similarLabel="More results" />
        </Section>
      ) : null}

      {tools.length ? (
        <Section id="tools" title="Free tools for you">
          <FeaturedList items={tools.map((t) => card(t, "Free tool"))} />
        </Section>
      ) : null}

      {guides.length ? (
        <Section id="guides" title={`Guides for ${d.industryName.toLowerCase()}`} link={{ href: "/blog", label: "All guides" }}>
          <FeaturedList items={guides.map((g) => card(g, POST_TYPE_LABEL[g.data.postType]))} similarLabel="More guides" />
        </Section>
      ) : null}

      <Section id="faq" title="Questions">
        <Faq items={d.faqs} />
        <div className="max-w-[68ch]">
          <SourcesList sources={d.sources} />
        </div>
      </Section>

      <CtaBand />
      <RelatedLinks
        groups={[
          { title: "Where we work", links: locations.map((l) => ({ href: l.url, label: label(l) })) },
          { title: "Use cases", links: useCases.map((u) => ({ href: u.url, label: label(u) })) },
        ]}
      />
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
