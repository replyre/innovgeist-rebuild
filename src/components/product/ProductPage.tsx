import Image from "next/image";
import { notFound } from "next/navigation";
import { CtaBand, Faq, PageMeta, PageOpening, Section } from "@/components/blocks";
import { SourcesList } from "@/components/mdx";
import { MdxBody } from "@/content/mdx";
import type { Entry } from "@/content/load";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { crumbsFor, entryOr404, reviewerOf } from "@/site/entry";

const STATUS = { live: "Live", pilot: "In pilot", prototype: "Prototype" } as const;

export function productEntry(c: "software" | "products", slug: string) {
  return entryOr404(c, slug) as Entry<"software"> | undefined;
}

export function ProductPage({ e, kicker }: { e?: Entry<"software">; kicker: string }) {
  if (!e) notFound();
  const d = e.data;
  const [shot, ...more] = d.screenshots;
  const primary = d.demoUrl ? { href: d.demoUrl, label: "Try the demo" } : d.externalUrl ? { href: d.externalUrl, label: `Open ${d.productName}` } : undefined;

  return (
    <main id="main">
      <PageOpening
        crumbs={crumbsFor(e)}
        kicker={`${kicker} · ${STATUS[d.productStatus]}`}
        title={d.title}
        answer={d.answer}
        audit={primary ? null : "/audit"}
        secondary={primary}
        visual={
          shot ? (
            <Image src={shot.src} alt={shot.alt} width={1200} height={800} priority sizes="(min-width: 1024px) 40vw, 100vw" className="w-full rounded-xl shadow-lift" />
          ) : (
            <div className="rounded-xl bg-surface p-5 shadow-lift md:p-6">
              <p className="text-label uppercase text-text-3 mono">{d.productName}</p>
              <ul className="mt-4 grid gap-3">
                {d.features.slice(0, 4).map((f) => (
                  <li key={f.title} className="border-t border-line pt-3 first:border-0 first:pt-0">
                    <p className="text-body font-[600]">{f.title}</p>
                    <p className="mt-0.5 text-small text-text-2">{f.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          )
        }
      />

      <Section id="who">
        <div className="max-w-[65ch] rounded-l bg-surface-2 p-6">
          <p className="text-label uppercase text-text-3 mono">Built for</p>
          <p className="mt-2 text-lead text-n-800">{d.audience}</p>
        </div>
      </Section>

      <Section id="features" title="What it does">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {d.features.map((f) => (
            <div key={f.title} className="rounded-l bg-surface p-[22px] shadow-edge">
              <h3 className="text-h4 font-[600]">{f.title}</h3>
              <p className="mt-1.5 text-[15px] text-text-2">{f.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      {more.length ? (
        <Section id="screens" title="Screens">
          <div className="grid gap-4 md:grid-cols-2">
            {more.map((s) => (
              <Image key={s.src} src={s.src} alt={s.alt} width={1200} height={800} sizes="(min-width: 768px) 50vw, 100vw" className="w-full rounded-l shadow-edge" />
            ))}
          </div>
        </Section>
      ) : null}

      <Section>
        <article className="prose">
          <MdxBody entry={e} />
        </article>
      </Section>

      {d.faqs.length ? (
        <Section id="faq" title="Questions">
          <Faq items={d.faqs} />
          <div className="max-w-[68ch]">
            <SourcesList sources={d.sources} />
          </div>
        </Section>
      ) : null}

      <CtaBand title={`Need something like ${d.productName}?`} text="We build custom software and automation for teams that have outgrown spreadsheets. Start with a free call about what you need." href="/contact" label="Talk to us" />
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
