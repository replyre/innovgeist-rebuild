import { notFound } from "next/navigation";
import { CtaBand, FeaturedList, PageOpening, Section } from "@/components/blocks";
import { TagChips } from "@/components/blog";
import { JsonLd, breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { hubOgPath } from "@/seo/og";
import { POST_TYPE_LABEL, TAG_LABEL, posts, usedTags } from "@/site/blog";
import { card } from "@/site/entry";

export const metadata = pageMetadata({
  path: "/blog",
  ogImage: hubOgPath("/blog"),
  seoTitle: "Blog: WhatsApp, Sheets and follow-up automation",
  description: "Plain guides on WhatsApp Business API costs, CRM choices, n8n and follow-up automation for small businesses in the UAE, India and beyond, written from real builds.",
});

export default function BlogHub() {
  const all = posts();
  if (!all.length) notFound();
  const featured = all.find((p) => p.data.featured) ?? all[0];
  const ordered = [featured, ...all.filter((p) => p !== featured)];
  const tags = usedTags().map((t) => ({ href: `/blog/tag/${t}`, label: TAG_LABEL[t] }));
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/blog", label: "Blog" },
        ]}
        title="Guides from real automation builds"
        answer="Straight answers on what WhatsApp automation, CRMs and follow-up systems cost, how they work and which tools to pick. Every post is written from projects we have built, cites its sources and shows the date it was last checked."
        audit={null}
      >
        {tags.length ? (
          <div className="mt-8">
            <TagChips tags={[{ href: "/blog", label: "All" }, ...tags]} active="/blog" />
          </div>
        ) : null}
      </PageOpening>
      <Section id="posts">
        <FeaturedList items={ordered.map((p) => card(p, POST_TYPE_LABEL[p.data.postType]))} similarLabel="Latest" eager />
      </Section>
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }]), collectionLd("/blog", "Blog", String(metadata.description), ordered.map((p) => ({ href: p.url, title: p.data.title })))]} />
    </main>
  );
}
