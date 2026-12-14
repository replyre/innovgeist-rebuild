import { notFound } from "next/navigation";
import { CtaBand, FeaturedList, PageOpening, Section } from "@/components/blocks";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { cardsFor } from "@/site/cards";

export const metadata = pageMetadata({
  path: "/use-cases",
  ogImage: hubOgPath("/use-cases"),
  seoTitle: "What we automate: use cases",
  description: "Lead follow-up, WhatsApp replies, appointment and payment reminders, lead routing and more. Each use case shows the workflow, what you get and what we measure.",
});

export default function UseCasesHub() {
  const useCases = cardsFor("use-cases", "Use case", 50);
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
        <FeaturedList items={useCases} similarLabel="More use cases" />
      </Section>
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Use cases", path: "/use-cases" }]), collectionLd("/use-cases", "Use cases", String(metadata.description), useCases)]} />
    </main>
  );
}
