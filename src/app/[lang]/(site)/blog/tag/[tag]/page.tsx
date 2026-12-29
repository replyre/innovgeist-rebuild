import { notFound } from "next/navigation";
import { CtaBand, FeaturedList, PageOpening, Section } from "@/components/blocks";
import { TagChips } from "@/components/blog";
import { JsonLd, breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { POST_TYPE_LABEL, TAG_LABEL, isToolTag, postsTagged, tagIndexable, usedTags } from "@/site/blog";
import { card } from "@/site/entry";

export const dynamicParams = false;
export const generateStaticParams = () => usedTags().map((tag) => ({ tag }));

type Props = { params: Promise<{ tag: string }> };

export async function generateMetadata({ params }: Props) {
  const { tag } = await params;
  if (!isToolTag(tag)) return {};
  const name = TAG_LABEL[tag];
  return pageMetadata({
    path: `/blog/tag/${tag}`,
    seoTitle: `${name} guides and how-tos`,
    description: `Every Innovgeist guide about ${name} for small business automation: costs, setup, comparisons and the mistakes we see, written from real client builds.`,
    noindex: !tagIndexable(tag),
  });
}

export default async function TagArchive({ params }: Props) {
  const { tag } = await params;
  if (!isToolTag(tag)) notFound();
  const list = postsTagged(tag);
  if (!list.length) notFound();
  const name = TAG_LABEL[tag];
  const path = `/blog/tag/${tag}`;
  const tags = usedTags().map((t) => ({ href: `/blog/tag/${t}`, label: TAG_LABEL[t] }));
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/blog", label: "Blog" },
          { href: path, label: name },
        ]}
        kicker="Topic"
        title={`${name} guides`}
        audit={null}
      >
        <div className="mt-8">
          <TagChips tags={[{ href: "/blog", label: "All" }, ...tags]} active={path} />
        </div>
      </PageOpening>
      <Section id="posts">
        <FeaturedList items={list.map((p) => card(p, POST_TYPE_LABEL[p.data.postType]))} similarLabel="More" />
      </Section>
      <CtaBand />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name, path }])]} />
    </main>
  );
}
