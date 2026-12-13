import { notFound } from "next/navigation";
import { Container, CtaBand, Faq, FeaturedList, PageMeta, PageOpening, Section, formatDate } from "@/components/blocks";
import { PricingTeaser, hasPrices } from "@/components/site/PricingTeaser";
import { getCollection, getEntry, type Entry } from "@/content/load";
import { MdxBody } from "@/content/mdx";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { card, crumbsFor, entryMetadata, linked, reviewerOf } from "@/site/entry";

export const dynamicParams = false;
export function generateStaticParams() {
  return [...getCollection("locations"), ...getCollection("legal")].map((e) => ({ slug: e.slug }));
}

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string): Entry | undefined => getEntry("locations", slug) ?? getEntry("legal", slug);

export async function generateMetadata({ params }: Props) {
  const e = find((await params).slug);
  return e ? entryMetadata(e) : {};
}

export default async function TopLevelPage({ params }: Props) {
  const e = find((await params).slug);
  if (!e) notFound();
  return e.collection === "locations" ? <Location e={e as Entry<"locations">} /> : <Legal e={e as Entry<"legal">} />;
}

function Location({ e }: { e: Entry<"locations"> }) {
  const d = e.data;
  const industries = linked("industries", d.industries);
  const useCases = linked("use-cases", d.useCases);
  return (
    <main id="main">
      <PageOpening crumbs={crumbsFor(e)} kicker={d.place} title={d.title} answer={d.answer} />
      <Section id="services" title={`What we automate in ${d.place}`}>
        <FeaturedList items={useCases.map((u) => card(u, "Use case"))} similarLabel="More automations" />
      </Section>
      <Section id="industries" title="Industries">
        <FeaturedList items={industries.map((i) => card(i, "Industry"))} similarLabel="More industries" />
      </Section>
      <Section>
        <article className="prose">
          <MdxBody entry={e} />
        </article>
      </Section>
      {d.localRules.length ? (
        <Section id="rules" title="Local rules we build around">
          <ul className="grid gap-3">
            {d.localRules.map((r) => (
              <li key={r.note} className="rounded-m bg-surface-2 p-4 text-small">
                {r.note}{" "}
                <a href={r.sourceUrl} target="_blank" rel="noopener" className="text-accent-text hover:underline">
                  Source
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
      {hasPrices() ? (
        <Section id="pricing" title={`Pricing in ${d.currency}`}>
          <PricingTeaser />
        </Section>
      ) : null}
      <Section id="remote" title="How we work with you">
        <p className="max-w-[65ch] text-lead text-n-800">{d.servedFrom}</p>
      </Section>
      <Section id="faq" title="Questions">
        <Faq items={d.faqs} />
      </Section>
      <CtaBand />
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}

function Legal({ e }: { e: Entry<"legal"> }) {
  const d = e.data;
  return (
    <main id="main">
      <PageOpening crumbs={crumbsFor(e)} title={d.title} audit={null} />
      <Container>
        <p className="mt-4 text-small text-text-3">
          Last updated <time dateTime={d.updated}>{formatDate(d.updated)}</time>
        </p>
        <article className="prose mt-8">
          <MdxBody entry={e} />
        </article>
      </Container>
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
