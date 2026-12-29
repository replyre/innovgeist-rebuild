import { notFound } from "next/navigation";
import { Card, CtaBand, PageOpening, Section } from "@/components/blocks";
import { ToolsHub } from "@/components/tools/ToolsHub";
import { allTemplates } from "@/site/templates";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { photoFor, sortForList, titlesAfterFirst, toCard, visibleEntries } from "@/site/cards";

const PICKS = ["mail-merge-from-sheet", "payment-reminder-emails", "website-enquiry-to-sheet", "form-leads-to-whatsapp-alert", "lead-follow-up-until-reply", "contact-form-to-sheet-and-email"];

export const metadata = pageMetadata({
  path: "/free-tools",
  ogImage: hubOgPath("/free-tools"),
  seoTitle: "Free tools for small businesses",
  description: "Free WhatsApp link and QR generator, message templates and business calculators. No sign-up. Use them as they are, or ask us to automate the job for you.",
});

export default function ToolsHubPage() {
  const tools = titlesAfterFirst(sortForList(visibleEntries("tools")).map((e) => ({ ...toCard(e, "Free tool"), image: photoFor("tools", e), type: (e.data as { toolType: string }).toolType })));
  if (!tools.length) notFound();
  const templates = allTemplates();
  const picks = PICKS.map((s) => templates.find((x) => x.href.endsWith(`/${s}`))).filter((x) => x !== undefined);
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/free-tools", label: "Free tools" },
        ]}
        title="Free tools, no sign-up"
        answer="Small tools we built for our own automation work and made free: WhatsApp links and QR codes, ready-to-send message templates and quick calculators. Use them as they are, or ask us to connect the same job to your WhatsApp and Google Sheet so it runs on its own."
        audit={null}
        secondary={picks.length ? { href: "#automation-templates", label: "Free automation templates" } : undefined}
      />
      <Section id="tools">
        <ToolsHub items={tools} />
      </Section>
      {picks.length ? (
        <Section
          id="automation-templates"
          title="Free automation templates"
          intro={`${templates.length} ready-made Google Apps Script and n8n automations with setup guides. Pick one and we email it to you.`}
          link={{ href: "/automation#templates", label: `All ${templates.length} templates` }}
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {picks.map((c) => (
              <Card key={c.href} item={c} />
            ))}
          </div>
        </Section>
      ) : null}
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Free tools", path: "/free-tools" }]), collectionLd("/free-tools", "Free tools", String(metadata.description), tools)]} />
    </main>
  );
}
