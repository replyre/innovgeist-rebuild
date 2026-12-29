import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, Faq, FeaturedList, PageMeta, PageOpening, RelatedLinks, Section, arrowIcon, linkArrow } from "@/components/blocks";
import { FlowRun } from "@/components/flow/FlowRun";
import { ArrowRight, StepIcon, iconFor } from "@/components/icons";
import { LeadDemo } from "@/components/flow/LeadDemo";
import { LeadSources } from "@/components/flow/LeadSources";
import { LogoCollage } from "@/components/flow/LogoCollage";
import { StoryDemo } from "@/components/flow/StoryDemo";
import { WorkflowCards } from "@/components/flow/WorkflowCards";
import { logoFor } from "@/site/logos";
import { SmartList } from "@/components/blocks/SmartList";
import { automationItem, automationsBasedOn, industryOf } from "@/site/automations";
import { VideoEmbed } from "@/components/mdx/VideoEmbed";
import { PricingTeaser, hasPrices } from "@/components/site/PricingTeaser";
import { SourcesList } from "@/components/mdx";
import { MdxBody } from "@/content/mdx";
import { POST_TYPE_LABEL, postsFor } from "@/site/blog";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { card, crumbsFor, entryMetadata, entryOr404, label, linked, reviewerOf, slugParams } from "@/site/entry";

const ROLE: Record<string, string> = {
  "WhatsApp Business API": "Alerts, instant replies and follow-ups",
  "Google Sheets": "Your lead tracker",
  n8n: "Runs the workflow",
  Zapier: "Runs the workflow",
  Make: "Runs the workflow",
};

export const dynamicParams = false;
export const generateStaticParams = slugParams("use-cases");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("use-cases", (await params).slug);
  return e ? entryMetadata(e) : {};
}

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" className="mt-1 shrink-0 text-accent">
    <path d="M5 12.5 10 17 19 7" />
  </svg>
);

export default async function UseCasePage({ params }: Props) {
  const e = entryOr404("use-cases", (await params).slug);
  if (!e) notFound();
  const d = e.data;
  const guides = postsFor("useCase", e.slug).slice(0, 4);
  const industries = linked("industries", d.industries);
  const related = linked("use-cases", d.relatedUseCases);
  const builtFor = automationsBasedOn(e.slug);
  const tool = d.tool ? linked("tools", [d.tool])[0] : undefined;

  return (
    <main id="main">
      <PageOpening crumbs={crumbsFor(e)} kicker="Use case" title={d.title} answer={d.answer} visual={d.demo ? <StoryDemo demo={d.demo} stack={d.stack} /> : d.ogThread && d.leadSources.length ? <LeadDemo thread={d.ogThread} source={d.leadSources[0].name} /> : <FlowRun title={d.title} steps={d.workflow} stack={d.stack} />} />

      <Section id="problem">
        <div className="max-w-[65ch] rounded-l bg-surface-2 p-6">
          <p className="text-label uppercase text-text-3 mono">The problem</p>
          <p className="mt-2 text-lead text-n-800">{d.problem}</p>
        </div>
      </Section>

      {d.leadSources.length ? (
        <Section id="sources" title="Every lead source, one flow" intro="Wherever an enquiry starts, it lands in the same sheet and the same WhatsApp alert, within seconds.">
          <LeadSources sources={d.leadSources} steps={d.workflow} />
        </Section>
      ) : null}

      <Section id="how" title="How it works">
        {d.demo ? (
          <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {d.workflow.map((st, i) => {
              const text = "trigger" in st ? st.trigger : st.action;
              return (
                <li key={text} className="flex gap-4 border-t border-line py-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-m bg-accent-soft text-accent-text">
                    <StepIcon name={iconFor(text)} size={18} />
                  </span>
                  <div>
                    <p className="text-label uppercase text-text-3 mono">
                      {String(i + 1).padStart(2, "0")} · {i === 0 ? "When" : "Then"}
                    </p>
                    <p className="mt-1 text-body font-[560] text-pretty">{text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <WorkflowCards steps={d.workflow} ctx={{ buyer: d.ogThread?.buyer ?? "Sara", agent: d.ogThread?.agent ?? "your team", interest: d.ogThread?.interest ?? "your enquiry", sources: d.leadSources.length ? d.leadSources.map((s) => s.name) : d.stack }} />
        )}
      </Section>

      {d.video ? (
        <Section id="video" title="See it run" intro="The whole workflow in one short loop, with sample data.">
          <VideoEmbed video={d.video} />
        </Section>
      ) : null}

      <Section>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-16">
          <article className="prose">
            <MdxBody entry={e} />
          </article>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-l bg-surface p-6 shadow-edge">
              <h2 className="mb-3 text-label uppercase text-text-3 mono">Built with</h2>
              <LogoCollage items={d.stack.filter((n) => logoFor(n)).map((n) => ({ name: n, role: ROLE[n] ?? d.leadSources.find((l) => l.name === n)?.via ?? "Connected to your workflow" }))} />
              <Link href="/audit" className={`${linkArrow} mt-5`}>
                Check your current setup <ArrowRight className={arrowIcon} />
              </Link>
            </div>
          </aside>
        </div>
      </Section>

      <Section id="deliverables" title="What you get">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <ul className="grid content-start gap-3">
            {d.whatYouGet.map((w) => (
              <li key={w} className="flex gap-3 text-body">
                <Check />
                {w}
              </li>
            ))}
          </ul>
          <div className="rounded-l bg-surface p-6 shadow-edge">
            <h3 className="text-label uppercase text-text-3 mono">What we measure and report</h3>
            <ul className="mt-3 grid gap-2">
              {d.measuredBy.map((m) => (
                <li key={m} className="text-body">
                  {m}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-small text-text-2">You get these numbers before we start and again after 30 days.</p>
          </div>
        </div>
      </Section>

      <Section id="industries" title="Works for">
        <FeaturedList items={industries.map((i) => card(i))} similarLabel="Also for" />
      </Section>

      {builtFor.length ? (
        <Section id="built-for" title="Built for your industry">
          <SmartList items={builtFor.map((a) => automationItem(a, industryOf(a)?.data.industryName.split(/[:,]/)[0]))} similarLabel="More" />
        </Section>
      ) : null}

      {tool ? (
        <Section id="tool">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-l bg-accent-soft p-6">
            <div>
              <p className="text-label uppercase text-accent-text mono">Free tool</p>
              <p className="mt-1 text-h4 font-[600]">{label(tool)}</p>
            </div>
            <Link href={tool.url} className={linkArrow}>
              Try it free <ArrowRight className={arrowIcon} />
            </Link>
          </div>
        </Section>
      ) : null}

      {hasPrices() ? (
        <Section id="pricing" title="Pricing">
          <PricingTeaser />
        </Section>
      ) : null}

      {guides.length ? (
        <Section id="guides" title={"Guides"} link={{ href: "/blog", label: "All guides" }}>
          <FeaturedList items={guides.map((g) => card(g, POST_TYPE_LABEL[g.data.postType]))} similarLabel="More guides" />
        </Section>
      ) : null}

      <Section id="faq" title="Questions">
        <Faq items={d.faqs} />
        <div className="max-w-[68ch]">
          <SourcesList sources={d.sources} />
        </div>
      </Section>

      <CtaBand />
      <RelatedLinks groups={[{ title: "Related automations", links: related.map((r) => ({ href: r.url, label: label(r) })) }]} />
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
