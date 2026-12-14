import { notFound } from "next/navigation";
import { CtaBand, PageOpening, Section } from "@/components/blocks";
import { ToolsHub } from "@/components/tools/ToolsHub";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { sortForList, toCard, visibleEntries } from "@/site/cards";

export const metadata = pageMetadata({
  path: "/free-tools",
  ogImage: hubOgPath("/free-tools"),
  seoTitle: "Free tools for small businesses",
  description: "Free WhatsApp link and QR generator, message templates and business calculators. No sign-up. Use them as they are, or ask us to automate the job for you.",
});

export default function ToolsHubPage() {
  const tools = sortForList(visibleEntries("tools")).map((e) => ({ ...toCard(e, "Free tool"), type: (e.data as { toolType: string }).toolType }));
  if (!tools.length) notFound();
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/free-tools", label: "Free tools" },
        ]}
        title="Free tools, no sign-up"
        answer="Small tools we built for our own automation work and made free: WhatsApp links and QR codes, ready-to-send message templates and quick calculators. Use them as they are, or ask us to connect the same job to your CRM so it runs on its own."
        audit={null}
      />
      <Section id="tools">
        <ToolsHub items={tools} />
      </Section>
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Free tools", path: "/free-tools" }]), collectionLd("/free-tools", "Free tools", String(metadata.description), tools)]} />
    </main>
  );
}
