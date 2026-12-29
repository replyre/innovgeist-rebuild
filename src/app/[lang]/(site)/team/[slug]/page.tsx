import { notFound } from "next/navigation";
import { Breadcrumbs, Container, CtaBand, FeaturedList, Section } from "@/components/blocks";
import { Avatar } from "@/components/blog";
import { MdxBody } from "@/content/mdx";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { ogPath } from "@/seo/og";
import { POST_TYPE_LABEL, posts } from "@/site/blog";
import { card, crumbsFor, entryOr404, slugParams } from "@/site/entry";

export const dynamicParams = false;
export const generateStaticParams = slugParams("people");

type Props = { params: Promise<{ slug: string }> };

const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");
const SITE_NAME: Record<string, string> = { "linkedin.com": "LinkedIn", "x.com": "X", "twitter.com": "X", "github.com": "GitHub", "youtube.com": "YouTube", "instagram.com": "Instagram" };

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("people", (await params).slug);
  if (!e) return {};
  const p = e.data;
  return pageMetadata({ path: e.url, seoTitle: `${p.name}, ${p.role}`, description: p.description ?? `${p.name} is ${p.role} at Innovgeist and works on ${p.expertise.slice(0, 3).join(", ")}.`, type: "profile", ogImage: ogPath(e) });
}

export default async function PersonPage({ params }: Props) {
  const e = entryOr404("people", (await params).slug);
  if (!e) notFound();
  const p = e.data;
  const written = posts().filter((x) => x.data.author === e.slug || x.data.reviewedBy === e.slug);
  return (
    <main id="main">
      <Container className="pt-10 md:pt-14">
        <Breadcrumbs items={crumbsFor(e)} />
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar person={e} size={96} />
          <div>
            <h1 className="text-h1 font-[640] [font-stretch:85%]">{p.name}</h1>
            <p className="mt-1 text-lead text-text-2">{p.role}, Innovgeist</p>
          </div>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-16">
          <div>
            <p className="max-w-[65ch] text-lead text-n-800">{p.bio}</p>
            <article className="prose mt-8">
              <MdxBody entry={e} />
            </article>
          </div>
          <aside className="grid content-start gap-6 rounded-l bg-surface p-6 shadow-edge">
            <div>
              <h2 className="text-label uppercase text-text-3 mono">Works on</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.expertise.map((x) => (
                  <li key={x} className="inline-flex h-8 items-center rounded-m bg-surface-2 px-3 text-small">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            {p.sameAs.length ? (
              <div>
                <h2 className="text-label uppercase text-text-3 mono">Elsewhere</h2>
                <ul className="mt-3 grid gap-1.5">
                  {p.sameAs.map((u) => (
                    <li key={u}>
                      <a href={u} target="_blank" rel="noopener me" className="text-body text-accent-text hover:underline">
                        {SITE_NAME[host(u)] ?? host(u)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </Container>
      {written.length ? (
        <Section id="posts" title={`Written by ${p.name.split(" ")[0]}`}>
          <FeaturedList items={written.map((x) => card(x, POST_TYPE_LABEL[x.data.postType]))} similarLabel="More" />
        </Section>
      ) : null}
      <CtaBand />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
