import { notFound } from "next/navigation";
import { CtaBand, FeaturedList, PageOpening, Section } from "@/components/blocks";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { cardsFor } from "@/site/cards";

export const metadata = pageMetadata({
  path: "/products",
  ogImage: hubOgPath("/products"),
  seoTitle: "Products you can use today",
  description: "Ready-made apps from Innovgeist that small businesses and teams can use straight away, such as Invoice Studio for invoices and TeamVault for project management.",
});

export default function ProductsHub() {
  const items = cardsFor("products", "Product", 50);
  if (!items.length) notFound();
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/products", label: "Products" },
        ]}
        title="Products"
        answer="Apps we have built that you can open and use today, many of them free to try. Each page shows what the app does, who it suits and how to get started."
        audit={null}
      />
      <Section id="products">
        <FeaturedList items={items} similarLabel="More products" />
      </Section>
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Products", path: "/products" }]), collectionLd("/products", "Products", String(metadata.description), items)]} />
    </main>
  );
}
