import { notFound } from "next/navigation";
import { CtaBand, PageOpening, Section } from "@/components/blocks";
import { FilterHub } from "@/components/site/FilterHub";
import { getEntry, type Entry } from "@/content/load";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { sortForList, visibleEntries } from "@/site/cards";
import { MARKET_LABEL, fmtValue } from "@/site/labels";

export const metadata = pageMetadata({
  path: "/case-studies",
  ogImage: hubOgPath("/case-studies"),
  seoTitle: "Case studies: automation results for real clients",
  description: "Automations Innovgeist has delivered for real businesses, with reply times, bookings and follow-ups measured before and after. Clients are named only with their permission.",
});

export default function CaseStudiesHub() {
  const list = sortForList(visibleEntries("case-studies")) as Entry<"case-studies">[];
  if (!list.length) notFound();
  const labels: Record<string, string> = {};
  const items = list.map((e) => {
    const d = e.data;
    const ind = getEntry("industries", d.industry);
    labels[d.industry] = ind?.data.industryName ?? d.industry;
    return {
      href: e.url,
      title: d.title,
      text: d.description,
      kicker: `${labels[d.industry]} · ${MARKET_LABEL[d.market]}`,
      kpis: d.results.slice(0, 2).map((r) => ({ value: `${fmtValue(r.after)}${r.unit ? ` ${r.unit}` : ""}`, label: `${r.metric}, was ${fmtValue(r.before)}${r.unit ? ` ${r.unit}` : ""}` })),
      group: d.industry,
    };
  });
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/case-studies", label: "Case studies" },
        ]}
        title="Case studies"
        answer="Automations we have delivered for real businesses, with the numbers measured before and after. Each one names the client only with their written permission; otherwise the business is described by its industry and market."
      />
      <Section id="list">
        <FilterHub items={items} labels={labels} ariaLabel="Filter by industry" similarLabel="More results" />
      </Section>
      <CtaBand title="Want results like these?" text="Start with a free audit of how you reply, follow up and book today. You get the three fixes worth doing first and a fixed quote." />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Case studies", path: "/case-studies" }]), collectionLd("/case-studies", "Case studies", String(metadata.description), items)]} />
    </main>
  );
}
