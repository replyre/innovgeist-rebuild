import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, Container, FeaturedList, Faq, Section, arrowIcon, linkArrow } from "@/components/blocks";
import { AuthorBox, Byline, MoneyBand, RailCta, TagChips, Toc, personOf } from "@/components/blog";
import { BlogHero } from "@/components/blog/BlogHero";
import { ArrowRight } from "@/components/icons";
import { SourcesList } from "@/components/mdx";
import { MdxBody } from "@/content/mdx";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { ogPath } from "@/seo/og";
import { POST_TYPE_LABEL, TAG_LABEL, moneyPageOf, relatedPosts } from "@/site/blog";
import { card, crumbsFor, entryOr404, label, linked, slugParams } from "@/site/entry";
import { headingsOf, readingMinutes } from "@/site/headings";

export const dynamicParams = false;
export const generateStaticParams = slugParams("blog");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("blog", (await params).slug);
  if (!e) return {};
  const d = e.data;
  return pageMetadata({ path: e.url, seoTitle: d.seoTitle, description: d.description, ogImage: d.ogImage ?? ogPath(e), type: "article", published: d.published, updated: d.updated, noindex: d.noindex });
}

export default async function BlogPost({ params }: Props) {
  const e = entryOr404("blog", (await params).slug);
  if (!e) notFound();
  const d = e.data;
  const author = personOf(d.author);
  const reviewer = personOf(d.reviewedBy);
  const money = moneyPageOf(e);
  const tool = d.tool ? linked("tools", [d.tool])[0] : undefined;
  const related = relatedPosts(e);
  const headings = headingsOf(e.body);
  const extra = [...(d.faqs.length ? [{ id: "faq", text: "Questions" }] : []), ...(d.sources.length ? [{ id: "sources-h", text: "Sources" }] : [])];
  const chips = [
    { href: "/blog", label: POST_TYPE_LABEL[d.postType] },
    ...d.tags.tool.map((t) => ({ href: `/blog/tag/${t}`, label: TAG_LABEL[t] })),
    ...(money ? [{ href: money.url, label: label(money) }] : []),
  ];

  return (
    <main id="main">
      <Container className="pt-10 md:pt-14">
        <Breadcrumbs items={crumbsFor(e)} />
        <div className="mt-8">
          <TagChips tags={chips} />
        </div>
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-16">
          <div>
            <h1 className="mt-5 max-w-[22em] text-h1 font-[640] [font-stretch:85%] text-balance">{d.title}</h1>
            <p className="mt-5 max-w-[65ch] border-s-[3px] border-accent ps-4 text-lead text-n-800 text-pretty">{d.answer}</p>
            <Byline author={author} reviewer={reviewer} published={d.published} updated={d.updated} minutes={readingMinutes(e.body)} />
          </div>
          <div className="lg:mt-5">
            <BlogHero e={e} money={money} headings={headings} />
          </div>
        </div>
      </Container>

      <Container className="pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,720px)_280px] lg:justify-between xl:gap-16">
          <div className="min-w-0">
            <details className="mb-8 rounded-l bg-surface-2 p-4 lg:hidden">
              <summary className="cursor-pointer text-label uppercase text-text-3 mono">On this page</summary>
              <div className="mt-3">
                <Toc items={headings} extra={extra} />
              </div>
            </details>
            <article className="prose">
              <MdxBody entry={e} />
            </article>
            {money ? <MoneyBand page={money} /> : null}
            {d.faqs.length ? (
              <section id="faq" aria-labelledby="faq-h" className="mt-12 max-w-[68ch] scroll-mt-24">
                <h2 id="faq-h" className="mb-4 text-h3 font-[620] [font-stretch:90%]">
                  Questions
                </h2>
                <Faq items={d.faqs} />
              </section>
            ) : null}
            <div className="max-w-[68ch]">
              <SourcesList sources={d.sources} />
              {author ? <AuthorBox person={author} /> : null}
            </div>
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-24 grid gap-8">
              <Toc items={headings} extra={extra} />
              <RailCta money={money} />
            </div>
          </aside>
        </div>
      </Container>

      {tool ? (
        <Section>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-l bg-surface p-6 shadow-edge">
            <div>
              <p className="text-label uppercase text-text-3 mono">Free tool</p>
              <p className="mt-1 text-h4 font-[600]">{label(tool)}</p>
            </div>
            <Link href={tool.url} className={linkArrow}>
              Try it free <ArrowRight className={arrowIcon} />
            </Link>
          </div>
        </Section>
      ) : null}

      {related.length ? (
        <Section id="related" title="Keep reading" link={{ href: "/blog", label: "All posts" }}>
          <FeaturedList items={related.map((r) => card(r, POST_TYPE_LABEL[r.data.postType]))} similarLabel="More posts" />
        </Section>
      ) : null}

      <div className="pb-8" />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
