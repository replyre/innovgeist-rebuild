import { notFound } from "next/navigation";
import { CtaBand, FeaturedList, PageOpening, Section } from "@/components/blocks";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { cardsFor } from "@/site/cards";

export const metadata = pageMetadata({
  path: "/research",
  ogImage: hubOgPath("/research"),
  seoTitle: "Research on lead response and follow-up",
  description: "Original studies from Innovgeist on how fast businesses reply to enquiries and follow up, with the method, sample, limits and the raw data you can download.",
});

export default function ResearchHub() {
  const items = cardsFor("research", "Study", 50);
  if (!items.length) notFound();
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/research", label: "Research" },
        ]}
        title="Research"
        answer="Studies we run ourselves on how businesses handle enquiries: how fast they reply, how often they follow up and what that costs them. Each study shows its method, sample size and limits, and you can download the data behind it."
        audit={null}
      />
      <Section id="studies">
        <FeaturedList items={items} similarLabel="More studies" />
      </Section>
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Research", path: "/research" }]), collectionLd("/research", "Research", String(metadata.description), items)]} />
    </main>
  );
}
