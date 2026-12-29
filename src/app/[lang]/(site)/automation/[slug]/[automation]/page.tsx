import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, Faq, PageMeta, PageOpening, RelatedLinks, Section, arrowIcon, linkArrow } from "@/components/blocks";
import { SmartList } from "@/components/blocks/SmartList";
import { FlowRun } from "@/components/flow/FlowRun";
import { LeadDemo } from "@/components/flow/LeadDemo";
import { LeadSources } from "@/components/flow/LeadSources";
import { LogoCollage } from "@/components/flow/LogoCollage";
import { StoryDemo } from "@/components/flow/StoryDemo";
import { WorkflowCards } from "@/components/flow/WorkflowCards";
import { ArrowRight } from "@/components/icons";
import { SourcesList } from "@/components/mdx";
import { PricingTeaser, hasPrices } from "@/components/site/PricingTeaser";
import { getCollection } from "@/content/load";
import { MdxBody } from "@/content/mdx";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { automationItem, automationsFor, industryOf } from "@/site/automations";
import { crumbsFor, entryMetadata, entryOr404, label, linked, reviewerOf } from "@/site/entry";
import { logoFor } from "@/site/logos";

const ROLE: Record<string, string> = {
  "WhatsApp Business API": "Alerts, replies and reminders",
  "Google Sheets": "Your tracker",
  n8n: "Runs the workflow",
  Zapier: "Runs the workflow",
  Make: "Runs the workflow",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getCollection("industry-automations").map((e) => {
    const [slug, automation] = e.slug.split("/");
    return { slug, automation };
  });
}

type Props = { params: Promise<{ slug: string; automation: string }> };

const find = async (params: Props["params"]) => {
  const p = await params;
  return entryOr404("industry-automations", `${p.slug}/${p.automation}`);
};

export async function generateMetadata({ params }: Props) {
  const e = await find(params);
  return e ? entryMetadata(e) : {};
}

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" className="mt-1 shrink-0 text-accent">
    <path d="M5 12.5 10 17 19 7" />
  </svg>
);

export default async function IndustryAutomationPage({ params }: Props) {
  const e = await find(params);
  if (!e) notFound();
  const d = e.data;
  const industry = industryOf(e);
  const industryName = industry?.data.industryName.split(/[:,]/)[0] ?? "";
  const base = d.basedOn ? linked("use-cases", [d.basedOn])[0] : undefined;
  const siblings = automationsFor(d.industry).filter((x) => x.slug !== e.slug);

  return (
    <main id="main">
      <PageOpening
        crumbs={crumbsFor(e)}
        kicker={`${industryName} · ${d.category}`}
        title={d.title}
        answer={d.answer}
        visual={d.demo ? <StoryDemo demo={d.demo} stack={d.stack} /> : d.ogThread && d.leadSources.length ? <LeadDemo thread={d.ogThread} source={d.leadSources[0].name} /> : <FlowRun title={d.title.split(":")[0]} steps={d.workflow} stack={d.stack} />}
      />

      <Section id="problem">
        <div className="max-w-[65ch] rounded-l bg-surface-2 p-6">
          <p className="text-label uppercase text-text-3 mono">The problem</p>
          <p className="mt-2 text-lead text-n-800">{d.problem}</p>
        </div>
      </Section>

      {d.leadSources.length ? (
        <Section id="sources" title="Every source, one flow">
          <LeadSources sources={d.leadSources} steps={d.workflow} />
        </Section>
      ) : null}

      <Section id="how" title="How it works">
        <WorkflowCards steps={d.workflow} ctx={{ buyer: d.ogThread?.buyer ?? "Sara", agent: d.ogThread?.agent ?? "your team", interest: d.ogThread?.interest ?? "your enquiry", sources: d.leadSources.length ? d.leadSources.map((s) => s.name) : d.stack }} />
      </Section>

      <Section>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-16">
          <article className="prose">
            <MdxBody entry={e} />
          </article>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-l bg-surface p-6 shadow-edge">
              <h2 className="mb-3 text-label uppercase text-text-3 mono">Built with</h2>
              <LogoCollage items={d.stack.filter((n) => logoFor(n)).map((n) => ({ name: n, role: ROLE[n] ?? "Connected to your workflow" }))} />
              {base ? (
                <Link href={base.url} className={`${linkArrow} mt-5`}>
                  {label(base).split(":")[0].split(" with ")[0]} <ArrowRight className={arrowIcon} />
                </Link>
              ) : null}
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

      {hasPrices() ? (
        <Section id="pricing" title="Pricing">
          <PricingTeaser />
        </Section>
      ) : null}

      {siblings.length ? (
        <Section id="more" title={`More automations for ${industryName.toLowerCase()}`} link={industry ? { href: industry.url, label: `All for ${industryName.toLowerCase()}` } : undefined}>
          <SmartList items={siblings.map((x) => automationItem(x))} similarLabel="More" />
        </Section>
      ) : null}

      <Section id="faq" title="Questions">
        <Faq items={d.faqs} />
        <div className="max-w-[68ch]">
          <SourcesList sources={d.sources} />
        </div>
      </Section>

      <CtaBand />
      <RelatedLinks
        groups={[
          { title: industryName, links: industry ? [{ href: industry.url, label: `${industryName} automation` }] : [] },
          { title: "Built on", links: base ? [{ href: base.url, label: label(base) }] : [] },
        ].filter((g) => g.links.length)}
      />
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
