import { notFound } from "next/navigation";
import { CtaBand, FeaturedList, PageOpening, Section } from "@/components/blocks";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { cardsFor } from "@/site/cards";

export const metadata = pageMetadata({
  path: "/automation",
  ogImage: hubOgPath("/automation"),
  seoTitle: "Business automation by industry",
  description: "Done-for-you WhatsApp, CRM and follow-up automation for real estate, clinics, salons, schools and more. See what we automate for your industry and how it works.",
});

export default function AutomationHub() {
  const industries = cardsFor("industries", "Industry", 50);
  if (!industries.length) notFound();
  const useCases = cardsFor("use-cases", "Use case", 50);
  const locations = cardsFor("locations", "Location", 20);
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/automation", label: "Automation" },
        ]}
        title="Automation for your industry"
        answer="We build done-for-you automations that answer every enquiry in seconds, follow up until it books, and keep your CRM or sheet up to date. Each industry page shows the problems we fix, the workflow we set up and the tools it connects to."
      />
      <Section id="industries" title="By industry">
        <FeaturedList items={industries} similarLabel="More industries" />
      </Section>
      {useCases.length ? (
        <Section id="use-cases" title="By use case">
          <FeaturedList items={useCases} similarLabel="More use cases" />
        </Section>
      ) : null}
      {locations.length ? (
        <Section id="locations" title="Where we work">
          <FeaturedList items={locations} similarLabel="More locations" />
        </Section>
      ) : null}
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Automation", path: "/automation" }]), collectionLd("/automation", "Automation", String(metadata.description), industries)]} />
    </main>
  );
}
