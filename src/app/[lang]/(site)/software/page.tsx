import { notFound } from "next/navigation";
import { CtaBand, PageOpening, Section } from "@/components/blocks";
import { SmartList } from "@/components/blocks/SmartList";
import { getCollection } from "@/content/load";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { cardsFor } from "@/site/cards";

export const metadata = pageMetadata({
  path: "/software",
  ogImage: hubOgPath("/software"),
  seoTitle: "Custom software for training, education and operations",
  description: "Software Innovgeist builds and runs for organisations: StayLearn for hotel staff training, Acaera for colleges and universities, and custom systems built to order.",
});

export default function SoftwareHub() {
  const status = new Map(getCollection("software").map((e) => [e.url, e.data.productStatus]));
  const items = cardsFor("software", "Software", 500).map((c) => ({ ...c, tags: [status.get(c.href) ?? "live"] }));
  const filters = [
    { value: "live", label: "Live" },
    { value: "pilot", label: "In pilot" },
    { value: "prototype", label: "Prototype" },
  ];
  if (!items.length) notFound();
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/software", label: "Software" },
        ]}
        title="Software we build"
        answer="Alongside automation, we build and run software for organisations with bigger needs: learning systems for hotels and colleges, internal tools and custom platforms. Each product page shows who it is for, what it does and whether it is live or in pilot."
        audit={null}
        secondary={{ href: "/contact", label: "Talk to us" }}
      />
      <Section id="software">
        <SmartList items={items} similarLabel="More software" filters={filters} filterLabel="Filter software" eager />
      </Section>
      <CtaBand title="Need software built?" text="Tell us what your team does today and where it breaks. We will come back with a plan and a fixed quote." href="/contact" label="Talk to us" />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Software", path: "/software" }]), collectionLd("/software", "Software", String(metadata.description), items)]} />
    </main>
  );
}
