import Link from "next/link";
import { CtaBand, PageOpening, Section } from "@/components/blocks";
import { Avatar } from "@/components/blog";
import { getData } from "@/content/data";
import type { Entry } from "@/content/load";
import { JsonLd, breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { ORG_ID, absoluteUrl } from "@/seo/site";
import { visibleEntries } from "@/site/cards";
import { MARKET_LABEL } from "@/site/labels";

export const metadata = pageMetadata({
  path: "/about",
  seoTitle: "About Innovgeist",
  description: "Innovgeist is an automation and software company from Lucknow, India, building done-for-you WhatsApp, CRM and follow-up automation for businesses in the UAE, India and beyond.",
});

const COUNTRY_TO_MARKET: Record<string, string> = { AE: "ae", IN: "in", GB: "uk", CA: "ca", US: "us" };

const HOW = [
  { title: "We measure first", detail: "Before changing anything we test how you reply, follow up and book today, so there is a number to beat." },
  { title: "We build on your accounts", detail: "Your WhatsApp number, your CRM or sheet, your calendar. If you ever stop working with us, everything stays with you." },
  { title: "We report back", detail: "After launch we measure the same things again and show you what changed, in plain numbers." },
];

export default function AboutPage() {
  const site = getData("site");
  const team = (visibleEntries("people") as Entry<"people">[]).sort((a, b) => a.data.name.localeCompare(b.data.name));
  const facts: [string, string][] = [
    ["Founded", site.foundingDate],
    ["Based in", `${site.address.locality}, India`],
    ["Works with", site.areaServed.map((c) => MARKET_LABEL[COUNTRY_TO_MARKET[c]] ?? c).join(", ")],
  ];
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/about", label: "About" },
        ]}
        title="We make sure no enquiry goes unanswered"
        answer={site.description}
        secondary={{ href: "/contact", label: "Contact us" }}
        visual={
          <dl className="grid gap-5 rounded-xl bg-surface p-6 shadow-lift md:p-7">
            {facts.map(([k, v]) => (
              <div key={k} className="border-t border-line pt-4 first:border-0 first:pt-0">
                <dt className="text-label uppercase text-text-3 mono">{k}</dt>
                <dd className="mt-1 text-lead font-[560]">{v}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <Section id="how" title="How we work">
        <ol className="grid gap-4 md:grid-cols-3">
          {HOW.map((s, i) => (
            <li key={s.title} className="rounded-l bg-surface-2 p-6">
              <p className="text-label uppercase text-text-3 mono">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-3 text-h4 font-[600]">{s.title}</p>
              <p className="mt-1.5 text-[15px] text-text-2">{s.detail}</p>
            </li>
          ))}
        </ol>
      </Section>

      {team.length ? (
        <Section id="team" title="The team">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((p) => (
              <li key={p.slug}>
                <Link href={p.url} className="flex items-center gap-4 rounded-l bg-surface p-5 shadow-edge transition-shadow hover:shadow-edge-hover">
                  <Avatar person={p} size={56} />
                  <span>
                    <span className="block text-h4 font-[600]">{p.data.name}</span>
                    <span className="block text-small text-text-2">{p.data.role}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <CtaBand />
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }]),
          { "@type": "AboutPage", "@id": `${absoluteUrl("/about")}#webpage`, url: absoluteUrl("/about"), name: "About Innovgeist", about: { "@id": ORG_ID } },
        ]}
      />
    </main>
  );
}
