import { notFound } from "next/navigation";
import { Breadcrumbs, Container, CtaBand, Faq, btnSecondary } from "@/components/blocks";
import { AuthorBox, Byline, Toc, personOf } from "@/components/blog";
import { SourcesList } from "@/components/mdx";
import { MdxBody } from "@/content/mdx";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { ogPath } from "@/seo/og";
import { crumbsFor, entryOr404, slugParams } from "@/site/entry";
import { headingsOf, readingMinutes } from "@/site/headings";

export const dynamicParams = false;
export const generateStaticParams = slugParams("research");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("research", (await params).slug);
  if (!e) return {};
  const d = e.data;
  return pageMetadata({ path: e.url, seoTitle: d.seoTitle, description: d.description, ogImage: d.ogImage ?? ogPath(e), type: "article", published: d.published, updated: d.updated, noindex: d.noindex });
}

export default async function ResearchPage({ params }: Props) {
  const e = entryOr404("research", (await params).slug);
  if (!e) notFound();
  const d = e.data;
  const author = personOf(d.author);
  const reviewer = personOf(d.reviewedBy);
  const headings = headingsOf(e.body);
  const extra = [
    { id: "findings", text: "Key findings" },
    { id: "method", text: "Method and limits" },
    ...(d.faqs.length ? [{ id: "faq", text: "Questions" }] : []),
    ...(d.sources.length ? [{ id: "sources-h", text: "Sources" }] : []),
  ];
  const nf = new Intl.NumberFormat("en");

  return (
    <main id="main">
      <Container className="pt-10 md:pt-14">
        <Breadcrumbs items={crumbsFor(e)} />
        <p className="mt-8 text-label uppercase text-accent-text mono">Research</p>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-16">
          <div>
            <h1 className="mt-3 max-w-[22em] text-h1 font-[640] [font-stretch:85%] text-balance">{d.title}</h1>
            <p className="mt-5 max-w-[65ch] border-s-[3px] border-accent ps-4 text-lead text-n-800 text-pretty">{d.answer}</p>
            <Byline author={author} reviewer={reviewer} published={d.published} updated={d.updated} minutes={readingMinutes(e.body)} />
          </div>
          <dl className="grid gap-5 rounded-xl bg-surface p-6 shadow-lift md:p-7">
            <div>
              <dt className="text-label uppercase text-text-3 mono">Businesses studied</dt>
              <dd className="mt-1 text-[44px] leading-none font-[500] tracking-[-0.03em] mono">{nf.format(d.sampleSize)}</dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="text-label uppercase text-text-3 mono">Fieldwork</dt>
              <dd className="mt-1 text-body font-[560]">{d.fieldworkPeriod}</dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="sr-only">Data</dt>
              <dd>
                <a href={d.dataset} download className={btnSecondary}>
                  Download the data (CSV)
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </Container>

      <Container className="pt-12">
        <section id="findings" aria-labelledby="findings-h" className="scroll-mt-24 rounded-xl bg-surface-2 p-8 md:p-10">
          <h2 id="findings-h" className="text-label uppercase text-text-3 mono">
            Key findings
          </h2>
          <ol className="mt-5 grid gap-5 md:grid-cols-2">
            {d.keyFindings.map((f, i) => (
              <li key={f} className="flex gap-4">
                <span className="mono text-small text-accent-text">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-lead text-n-800">{f}</span>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      <Container className="pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <Toc items={headings} extra={extra} />
            </div>
          </aside>
          <div className="min-w-0">
            <article className="prose">
              <MdxBody entry={e} />
            </article>
            <section id="method" aria-labelledby="method-h" className="mt-12 grid max-w-[68ch] scroll-mt-24 gap-6">
              <h2 id="method-h" className="text-h3 font-[620] [font-stretch:90%]">
                Method and limits
              </h2>
              <div>
                <h3 className="text-label uppercase text-text-3 mono">How we did it</h3>
                <p className="mt-2 text-body text-n-800">{d.methodology}</p>
              </div>
              <div className="rounded-l bg-surface-2 p-5">
                <h3 className="text-label uppercase text-text-3 mono">Limitations</h3>
                <p className="mt-2 text-body text-n-800">{d.limitations}</p>
              </div>
            </section>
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
        </div>
      </Container>

      <CtaBand />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
