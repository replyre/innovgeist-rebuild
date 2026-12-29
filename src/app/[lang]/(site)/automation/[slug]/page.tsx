import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, Faq, FeaturedList, PageMeta, PageOpening, Section, btnSecondary } from "@/components/blocks";
import { Toc } from "@/components/blog";
import { LeadDemo } from "@/components/flow/LeadDemo";
import { StepIcon } from "@/components/icons";
import { AreaTabs } from "@/components/industry/AreaTabs";
import { AreaBand, AreaChips, DayTimeline, FactsBand, FlowTile, areaIcon, areaId } from "@/components/industry";
import { AutomationRequest } from "@/components/lead/AutomationRequest";
import { SourcesList } from "@/components/mdx";
import { VideoEmbed } from "@/components/mdx/VideoEmbed";
import { PricingTeaser, hasPrices } from "@/components/site/PricingTeaser";
import { MdxBody } from "@/content/mdx";
import { INDUSTRY_FORMS } from "@/leads/industryForms";
import { JsonLd, entryJsonLd } from "@/seo/jsonld";
import { site } from "@/seo/site";
import { automationsFor } from "@/site/automations";
import { POST_TYPE_LABEL, postsFor } from "@/site/blog";
import { photoFor } from "@/site/cards";
import { card, crumbsFor, entryMetadata, entryOr404, label, linked, reviewerOf, slugParams } from "@/site/entry";
import { headingsOf } from "@/site/headings";

export const dynamicParams = false;
export const generateStaticParams = slugParams("industries");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = entryOr404("industries", (await params).slug);
  return e ? entryMetadata(e) : {};
}

const stepText = (s: { trigger: string } | { action: string }) => ("trigger" in s ? s.trigger : s.action);

export default async function IndustryPage({ params }: Props) {
  const e = entryOr404("industries", (await params).slug);
  if (!e) notFound();
  const d = e.data;
  const guides = postsFor("industry", e.slug)
    .filter((g) => g.data.postType !== "opinion")
    .slice(0, 4);
  const useCases = linked("use-cases", d.useCases);
  const automations = automationsFor(e.slug);
  const shortName = d.industryName.split(/[:,]/)[0];
  const lower = shortName.toLowerCase();
  const photo = photoFor("industries", e);
  const preset = INDUSTRY_FORMS[e.slug];
  const areaNames = Array.from(new Set([...d.painPoints.map((p) => p.area).filter((x): x is string => Boolean(x)), ...automations.map((a) => a.data.category), ...d.moreAutomations.map((m) => m.area)]));
  const areas = areaNames
    .map((area) => ({ area, problems: d.painPoints.filter((p) => p.area === area), pages: automations.filter((a) => a.data.category === area), more: d.moreAutomations.filter((m) => m.area === area) }))
    .filter((a) => a.pages.length + a.more.length + a.problems.length > 0);
  const total = automations.length + d.moreAutomations.length;
  const tools = linked("tools", d.tools);
  const cases = linked("case-studies", d.caseStudies);
  const facts = d.keyFacts.map((f) => ({ value: f.value, label: f.label, source: d.sources[f.source - 1] }));
  const moments = d.dayTimeline.map((m) => ({ ...m, href: m.automation ? `/automation/${e.slug}/${m.automation}` : undefined }));
  const headings = headingsOf(e.body);
  const audit = preset ? (
    <AutomationRequest
      variant="primary"
      area=""
      title={`Automation across your ${preset.noun}`}
      detail={d.answer}
      industryName={shortName}
      preset={preset}
      whatsapp={site.whatsapp}
      covers={[
        `Every recurring job in your ${preset.noun}, from the front office to reports`,
        "Where each one costs time or money today",
        "Which automations to build first, and the tools they connect",
        "A fixed quote and a start date, whether or not you go ahead",
      ]}
    />
  ) : null;

  return (
    <main id="main">
      <PageOpening
        crumbs={crumbsFor(e)}
        kicker={d.industryName}
        title={d.title}
        answer={d.answer}
        actions={
          <>
            {audit ?? (
              <Link href="/audit" className={btnSecondary}>
                Get a free audit
              </Link>
            )}
            <a href="#automations" className={btnSecondary}>
              See all {total} automations
            </a>
          </>
        }
        align={photo ? "stretch" : "center"}
        below={<AreaChips areas={areas.map((a) => a.area)} />}
        visual={
          photo ? (
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl shadow-edge lg:aspect-auto lg:min-h-[420px] lg:flex-1">
              <Image src={photo} alt="" fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
          ) : d.ogThread && d.leadSources.length ? (
            <LeadDemo thread={d.ogThread} source={d.leadSources[0].name} />
          ) : undefined
        }
      />

      {moments.length ? (
        <Section id="day" title={`A ${preset?.noun ?? lower} day, automated`} intro="What runs on its own while your team gets on with the real work. Each card is a message, row or reminder your team or customers actually see.">
          <DayTimeline moments={moments} />
        </Section>
      ) : null}

      {d.video ? (
        <Section id="video" title="See it run" intro="One short loop of the workflows above, from first enquiry to the owner's report, with sample data.">
          <VideoEmbed video={d.video} />
        </Section>
      ) : null}

      {areas.length ? (
        <Section id="automations" title={`Automations for ${lower}`} intro={`${total} automations in ${areas.length} areas. Each area shows what goes wrong today and what we automate. Pick any one for a free deep audit.`}>
          <AreaTabs areas={areas.map((a) => ({ id: areaId(a.area), label: a.area, count: a.pages.length + a.more.length }))} />
          <div>
            {areas.map((a) => (
              <AreaBand key={a.area} area={a.area} problems={a.problems}>
                {a.pages.map((p) => (
                  <FlowTile key={p.url} href={p.url} title={label(p).split(":")[0]} description={p.data.description} steps={p.data.workflow.slice(0, 3).map(stepText)} stack={p.data.stack} />
                ))}
                {a.more.length ? (
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {a.more.map((m) => (
                      <li key={m.title}>
                        {preset ? (
                          <AutomationRequest variant="tile" area={a.area} title={m.title} detail={m.detail} industryName={shortName} preset={preset} whatsapp={site.whatsapp}>
                            <span className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-surface-2 text-accent-text">
                                <StepIcon name={areaIcon(a.area)} size={16} />
                              </span>
                              <span>
                                <span className="block text-[15.5px] font-[600] text-text">{m.title}</span>
                                <span className="mt-1 block text-[14px] text-text-2">{m.detail}</span>
                              </span>
                            </span>
                          </AutomationRequest>
                        ) : (
                          <div className="rounded-l bg-surface p-5 shadow-edge">
                            <p className="text-[15.5px] font-[600]">{m.title}</p>
                            <p className="mt-1 text-[14px] text-text-2">{m.detail}</p>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </AreaBand>
            ))}
          </div>
        </Section>
      ) : null}

      {facts.length ? (
        <Section id="facts" title={`The numbers behind ${lower} admin`}>
          <FactsBand facts={facts} />
        </Section>
      ) : null}

      <Section id="guide">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_280px] xl:gap-16">
          <article className="prose [&_a[href^='/automation/']]:rounded-full [&_a[href^='/automation/']]:bg-accent-soft [&_a[href^='/automation/']]:px-2 [&_a[href^='/automation/']]:py-0.5 [&_a[href^='/automation/']]:font-[560] [&_a[href^='/automation/']]:text-accent-text [&_a[href^='/automation/']]:no-underline">
            <MdxBody entry={e} />
          </article>
          <aside className="hidden lg:block">
            <div className="sticky top-24 grid gap-8">
              <Toc items={headings} />
              {audit ? (
                <div className="rounded-l bg-surface p-5 shadow-edge">
                  <p className="text-[15px] font-[600]">Not sure where to start?</p>
                  <p className="mt-1 mb-4 text-[14px] text-text-2">We map your {preset?.noun}&apos;s recurring work and tell you what to automate first.</p>
                  {audit}
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      </Section>

      {d.compliance.length ? (
        <Section id="rules" title="Local rules we build around">
          <ul className="grid gap-3 md:grid-cols-2">
            {d.compliance.map((c) => (
              <li key={c.note} className="rounded-m bg-surface-2 p-4 text-small">
                <span className="me-2 text-label uppercase text-text-3 mono">{c.market}</span>
                {c.note}{" "}
                <a href={c.sourceUrl} target="_blank" rel="noopener" className="text-accent-text hover:underline">
                  Source
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {hasPrices() ? (
        <Section id="pricing" title="Pricing">
          <PricingTeaser />
        </Section>
      ) : null}

      {cases.length ? (
        <Section id="results" title="Results for real clients">
          <FeaturedList items={cases.map((c) => card(c, "Case study"))} similarLabel="More results" />
        </Section>
      ) : null}

      {tools.length ? (
        <Section id="tools" title="Free tools for you">
          <FeaturedList items={tools.map((t) => card(t, "Free tool"))} />
        </Section>
      ) : null}

      {guides.length ? (
        <Section id="guides" title={`Guides for ${lower}`} link={{ href: "/blog", label: "All guides" }}>
          <FeaturedList items={guides.map((g) => card(g, POST_TYPE_LABEL[g.data.postType]))} similarLabel="More guides" />
        </Section>
      ) : null}

      <Section id="faq" title="Questions">
        <Faq items={d.faqs} />
        {useCases.length ? (
          <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-small text-text-2">
            <span className="text-label uppercase text-text-3 mono">Also for every business</span>
            {useCases.map((u) => (
              <Link key={u.url} href={u.url} className="text-accent-text hover:underline">
                {label(u).split(":")[0]}
              </Link>
            ))}
          </p>
        ) : null}
        {d.sources.length ? (
          <details className="group mt-8 max-w-[68ch]">
            <summary className="cursor-pointer list-none text-label uppercase text-text-3 mono hover:text-text">
              Sources ({d.sources.length}) <span className="inline-block transition-transform group-open:rotate-90">›</span>
            </summary>
            <SourcesList sources={d.sources} bare />
          </details>
        ) : null}
      </Section>

      <CtaBand />
      <PageMeta updated={d.updated} reviewer={reviewerOf(e)} />
      <JsonLd data={entryJsonLd(e)} />
    </main>
  );
}
