import { notFound } from "next/navigation";
import { CtaBand, PageOpening, Section } from "@/components/blocks";
import { CaseGrid } from "@/components/site/Cases";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { caseItem, caseList } from "@/site/cases";

export const metadata = pageMetadata({
  path: "/case-studies",
  ogImage: hubOgPath("/case-studies"),
  seoTitle: "Case studies: automation results for real clients",
  description: "Systems Innovgeist has delivered for real businesses: the problem, what we built and the before-and-after results. Clients are named only with their permission.",
});

export default function CaseStudiesHub() {
  const list = caseList();
  if (!list.length) notFound();
  const items = list.map(caseItem);
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/case-studies", label: "Case studies" },
        ]}
        title="Case studies"
        answer="Systems we have delivered for real businesses: what was slowing them down, what we built, and what changed afterwards. Each one names the client only with their permission."
      />
      <Section id="list" className="pt-10">
        <CaseGrid items={items} eager />
      </Section>
      <CtaBand title="Want results like these?" text="Start with a free audit of how you reply, follow up and book today. You get the three fixes worth doing first and a fixed quote." />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Case studies", path: "/case-studies" }]), collectionLd("/case-studies", "Case studies", String(metadata.description), items)]} />
    </main>
  );
}
