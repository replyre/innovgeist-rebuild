import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Faq, PageMeta, PageOpening, Section, btnPrimary } from "@/components/blocks";
import { TemplateRequestForm } from "@/components/templates/TemplateRequestForm";
import { MdxBody } from "@/content/mdx";
import { cn } from "@/lib/cn";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { templateCard } from "@/site/templates";
import { crumbsFor, entryMetadata, entryOr404, label, linked, reviewerOf, slugParams } from "@/site/entry";

export const dynamicParams = false;
export const generateStaticParams = slugParams("templates");

type Props = { params: Promise<{ slug: string }> };

const PLATFORM = { "apps-script": "Google Apps Script", n8n: "n8n workflow" } as const;

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("templates", (await params).slug);
  return e ? entryMetadata(e) : {};
}

export default async function TemplatePage({ params }: Props) {
  const e = entryOr404("templates", (await params).slug);
  if (!e) notFound();
  const d = e.data;
  const next = d.leadsTo ? linked("use-cases", [d.leadsTo])[0] : undefined;
  const related = linked("templates", d.related).map(templateCard);
  const facts = [
    { k: "Runs on", v: d.platform === "n8n" ? "n8n" : "Apps Script" },
    { k: "Setup time", v: `About ${d.setupMinutes} minutes` },
    { k: "Level", v: d.difficulty === "easy" ? "Easy, no code" : "Medium" },
    { k: "Licence", v: d.license },
  ];

  return (
    <main id="main">
      <PageOpening
        crumbs={crumbsFor(e)}
        kicker={`Free template · ${PLATFORM[d.platform]}`}
        title={d.title}
        answer={d.answer}
        audit={null}
        align="start"
        visual={
          <div id="get" className="scroll-mt-24">
            <TemplateRequestForm slug={e.slug} title={d.title} platform={d.platform} />
          </div>
        }
      />


      <Section id="setup" title="Setup guide">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-16">
          <div>
            <article className="prose">
              <MdxBody entry={e} />
            </article>
            <p className="mt-8 text-small text-text-3">
              Credit: {d.credit}
              {d.sourceUrl ? (
                <>
                  {" "}
                  ·{" "}
                  <a href={d.sourceUrl} className="underline underline-offset-4" rel="noopener">
                    original source
                  </a>
                </>
              ) : null}
            </p>
          </div>
          <aside className="order-first lg:order-none">
            <div className="rounded-xl bg-surface p-6 shadow-edge lg:sticky lg:top-24">
              <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
                {facts.map((f) => (
                  <div key={f.k}>
                    <dt className="text-label uppercase text-text-3 mono">{f.k}</dt>
                    <dd className="mt-1 text-small font-[560]">{f.v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 border-t border-line pt-5 text-label uppercase text-text-3 mono">You need</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {d.needs.map((n) => (
                  <li key={n} className="rounded-full bg-surface-2 px-3 py-1.5 text-small">
                    {n}
                  </li>
                ))}
              </ul>
              <a href="#get" className={cn(btnPrimary, "mt-6 hidden w-full justify-center lg:inline-flex")}>
                Get the file free
              </a>
            </div>
          </aside>
        </div>
      </Section>

      <Section id="done-for-you">
        <div className="grid items-center gap-6 rounded-xl bg-surface-2 p-8 shadow-[inset_0_0_0_1px_var(--color-n-200)] md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <p className="text-label uppercase text-text-3 mono">Rather not set it up yourself?</p>
            <h2 className="mt-2 text-h3 font-[620] [font-stretch:90%]">{next ? label(next) : "We set it up and connect it to your business"}</h2>
            <p className="mt-2 max-w-[40em] text-body text-text-2">{next ? next.data.problem : "We install it in your own account, connect your forms, sheets and WhatsApp, test it with you and hand it over."}</p>
          </div>
          <Link href={next ? next.url : "/contact"} className={btnPrimary}>
            {next ? "See the done-for-you version" : "Talk to us"}
          </Link>
        </div>
      </Section>

      {d.faqs.length ? (
        <Section id="faq" title="Questions">
          <Faq items={d.faqs} />
        </Section>
      ) : null}

      {related.length ? (
        <Section id="related" title="Related templates">
          <div className={`grid gap-4 sm:grid-cols-2 ${related.length > 2 ? "lg:grid-cols-3" : ""}`}>
            {related.map((c) => (
              <Card key={c.href} item={c} />
            ))}
          </div>
        </Section>
      ) : null}
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
