import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, Faq, PageOpening, Section, btnPrimary, btnSecondary } from "@/components/blocks";
import { CurrencySwitch } from "@/components/site/CurrencySwitch";
import { Price } from "@/components/site/Price";
import { hasPrices } from "@/components/site/PricingTeaser";
import { getData } from "@/content/data";
import { MARKETS } from "@/content/schema";
import { cn } from "@/lib/cn";
import { JsonLd, breadcrumbLd, faqLd, offersFor } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { absoluteUrl } from "@/seo/site";

export const metadata = pageMetadata({
  path: "/pricing",
  seoTitle: "Automation pricing in AED, INR, GBP, CAD and USD",
  description: "What Innovgeist charges for WhatsApp and follow-up automation: a one-time setup fee, an optional monthly fee, and provider costs you pay directly at cost.",
});

const Mark = ({ v }: { v: boolean | string }) =>
  v === true ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" role="img" aria-label="Included" className="text-accent">
      <path d="M5 12.5 10 17 19 7" />
    </svg>
  ) : v === false ? (
    <span aria-label="Not included" className="text-text-3">—</span>
  ) : (
    <span className="text-small">{v}</span>
  );

export default function PricingPage() {
  if (!hasPrices()) notFound();
  const p = getData("pricing");
  const offers = p.plans.flatMap((pl) => offersFor(pl.id, [...MARKETS]));
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/pricing", label: "Pricing" },
        ]}
        title="Automation pricing"
        answer="We charge a one-time setup fee for each automation, plus an optional monthly fee for monitoring and changes. WhatsApp messages and any app subscriptions are billed to you directly by those providers, with no markup. Every project starts with a free audit, so the price is fixed before any work begins."
        audit={null}
      />

      <Section id="plans">
        <div className="mb-5 flex items-center justify-end gap-3">
          <span className="text-small text-text-2">Prices in</span>
          <CurrencySwitch />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {p.plans.map((pl) => (
            <div key={pl.id} className={cn("relative flex flex-col rounded-xl bg-surface p-7 shadow-edge", pl.featured && "shadow-[inset_0_0_0_2px_var(--color-accent)]")}>
              {pl.featured ? <p className="absolute -top-3 start-7 rounded-full bg-accent px-2.5 py-0.5 text-[12px] font-[600] text-n-0">Most chosen</p> : null}
              <h2 className="text-h4 font-[620]">{pl.name}</h2>
              <p className="mt-1 text-small text-text-2">{pl.summary}</p>
              <p className="mt-5 text-h2 font-[620] tracking-[-0.02em]">
                {pl.free ? "Free" : (
                  <>
                    {pl.setupFrom ? <span className="me-1.5 text-small font-normal text-text-2">From</span> : null}
                    <Price amounts={pl.setup} />
                  </>
                )}
              </p>
              {pl.monthly ? (
                <p className="mt-1 text-small text-text-2">
                  + <Price amounts={pl.monthly} suffix=" / month" />, optional
                </p>
              ) : null}
              {pl.note ? <p className="mt-2 text-small font-[560] text-accent-text">{pl.note}</p> : null}
              <ul className="mt-5 grid gap-2 border-t border-line pt-5 text-[15px]">
                {pl.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Mark v={true} />
                    {f}
                  </li>
                ))}
              </ul>
              {pl.cta ? (
                <Link href={pl.cta.href} className={cn(pl.featured ? btnPrimary : btnSecondary, "mt-7 justify-center")}>
                  {pl.cta.label}
                </Link>
              ) : null}
            </div>
          ))}
        </div>
        <p className="mt-4 text-small text-text-3">Each currency is a fixed price list, not a live conversion.</p>
      </Section>

      {p.guarantee ? (
        <Section id="guarantee" title={p.guarantee.title}>
          <ol className="grid gap-4 md:grid-cols-3">
            {p.guarantee.steps.map((s, i) => (
              <li key={s.title} className="rounded-l bg-surface-2 p-6">
                <p className="flex justify-between text-label uppercase text-text-3 mono">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{s.day}</span>
                </p>
                <p className="mt-3 text-h4 font-[600]">{s.title}</p>
                <p className="mt-1.5 text-[15px] text-text-2">{s.detail}</p>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {p.compare.length ? (
        <Section id="compare" title="What each plan includes">
          <div className="overflow-x-auto rounded-l bg-surface shadow-edge">
            <table className="w-full min-w-[560px] text-body">
              <thead>
                <tr>
                  <td className="p-4" />
                  {p.plans.map((pl) => (
                    <th key={pl.id} scope="col" className="p-4 text-start text-small font-[600]">
                      {pl.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {p.compare.map((r) => (
                  <tr key={r.feature} className="border-t border-line">
                    <th scope="row" className="p-4 text-start font-normal">
                      {r.feature}
                    </th>
                    {p.plans.map((pl) => (
                      <td key={pl.id} className="p-4">
                        <Mark v={r.values[pl.id] ?? false} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      {p.paidToOthers.length ? (
        <Section id="other-costs" title="What you pay providers directly" intro="No markup. You see these bills in your own accounts.">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.paidToOthers.map((o) => (
              <div key={o.item} className="rounded-l bg-surface p-[22px] shadow-edge">
                <dt className="text-h4 font-[600]">{o.item}</dt>
                <dd className="mt-1.5 text-[15px] text-text-2">{o.detail}</dd>
              </div>
            ))}
          </dl>
        </Section>
      ) : null}

      {p.faqs.length ? (
        <Section id="faq" title="Pricing questions">
          <Faq items={p.faqs} />
        </Section>
      ) : null}

      <CtaBand title="Get a fixed quote after a free audit." />
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]),
          { "@type": "WebPage", "@id": `${absoluteUrl("/pricing")}#webpage`, url: absoluteUrl("/pricing"), name: "Automation pricing", ...(offers.length ? { mainEntity: { "@type": "OfferCatalog", name: "Innovgeist automation plans", itemListElement: offers } } : {}) },
          ...[faqLd("/pricing", p.faqs)].filter((x) => x !== null),
        ]}
      />
    </main>
  );
}
