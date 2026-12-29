import { CtaBand, FeaturedList, PageOpening, Section } from "@/components/blocks";
import { TemplateGrid } from "@/components/templates/TemplateGrid";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { cardsFor, titlesAfterFirst } from "@/site/cards";
import { allTemplates } from "@/site/templates";

export const metadata = pageMetadata({
  path: "/automation",
  ogImage: hubOgPath("/automation"),
  seoTitle: "Free automation templates and done-for-you automation",
  description: "Free Google Apps Script and n8n templates with step-by-step setup guides, plus the done-for-you automations we build: follow-ups, reminders, lead alerts.",
});

export default function AutomationHub() {
  const templates = allTemplates();
  const useCases = titlesAfterFirst(cardsFor("use-cases", undefined, 50));
  const industries = titlesAfterFirst(cardsFor("industries", undefined, 50));
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/automation", label: "Automation" },
        ]}
        title="Automation templates you can use today"
        answer="Free Google Apps Script and n8n templates for everyday business work: form alerts, follow-up emails, payment reminders, Gmail to Sheets and more. Each comes with a setup guide. Want it running without the setup? We build the same automations for you."
      />
      {templates.length ? (
        <Section id="templates" title="Free templates" intro="Pick one, enter your email and we send the file with its setup guide.">
          <TemplateGrid items={templates} />
        </Section>
      ) : null}
      {useCases.length ? (
        <Section id="done-for-you" title="Done for you" intro="Automations we have built and run for businesses. We set them up in your own accounts.">
          <FeaturedList items={useCases} similarLabel="More we build" />
        </Section>
      ) : null}
      {industries.length ? (
        <Section id="industries" title="By industry">
          <FeaturedList items={industries} similarLabel="More industries" />
        </Section>
      ) : null}
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Automation", path: "/automation" }]), collectionLd("/automation", "Automation", String(metadata.description), [...templates, ...useCases, ...industries])]} />
    </main>
  );
}
