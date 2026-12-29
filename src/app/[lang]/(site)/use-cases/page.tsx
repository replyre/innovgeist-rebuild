import { notFound } from "next/navigation";
import { CtaBand, PageOpening, Section } from "@/components/blocks";
import { SmartList } from "@/components/blocks/SmartList";
import { getCollection } from "@/content/load";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { cardsFor, sortForList } from "@/site/cards";

export const metadata = pageMetadata({
  path: "/use-cases",
  ogImage: hubOgPath("/use-cases"),
  seoTitle: "What we automate: use cases",
  description: "Lead follow-up, WhatsApp replies, appointment and payment reminders, lead routing and more. Each use case shows the workflow, what you get and what we measure.",
});

export default function UseCasesHub() {
  const entries = sortForList(getCollection("use-cases"));
  const useCases = cardsFor("use-cases", undefined, 500).map((c) => ({ ...c, tags: (entries.find((e) => e.url === c.href)?.data as { industries: string[] } | undefined)?.industries ?? [] }));
  const filters = getCollection("industries").map((i) => ({ value: i.slug, label: i.data.industryName.split(/[:,]/)[0] }));
  if (!useCases.length) notFound();
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/use-cases", label: "Use cases" },
        ]}
        title="What we automate"
        answer="Each use case is one job we take off your team: replying to new enquiries, following up, booking, reminding and reporting. Every page shows the workflow step by step, what you get when it's live, and the numbers we report before and after."
      />
      <Section id="all">
        <SmartList items={useCases} similarLabel="More use cases" filters={filters} filterLabel="Filter by industry" eager />
      </Section>
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Use cases", path: "/use-cases" }]), collectionLd("/use-cases", "Use cases", String(metadata.description), useCases)]} />
    </main>
  );
}
