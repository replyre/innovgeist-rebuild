import Link from "next/link";
import { CtaBand, FeaturedList, Section, WorksWith, btnPrimary, btnSecondary } from "@/components/blocks";
import { HeroDemo } from "@/components/home/HeroDemo";
import { pageMetadata } from "@/seo/metadata";
import { site } from "@/seo/site";
import { cardsFor, latestPosts } from "@/site/cards";
import { codedLive } from "@/site/nav";

export const metadata = pageMetadata({
  path: "/",
  seoTitle: `${site.name}: ${site.tagline}`,
  description: site.shortDescription,
  absoluteTitle: true,
});

const STEPS = [
  { n: "01", title: "Free lead-leak audit", text: "We send test enquiries to your business and measure if, and how fast, you reply. You keep the report either way.", when: "3 days" },
  { n: "02", title: "We build your follow-up engine", text: "Instant replies, qualifying questions, bookings, reminders and agent alerts, connected to the tools you already pay for.", when: "14 days" },
  { n: "03", title: "You see the difference in numbers", text: "Reply times, follow-ups sent and bookings, before and after. If reply time didn’t improve, month two is free.", when: "30 days" },
];

const INTEGRATIONS = [
  { title: "Channels", items: [{ name: "WhatsApp Business" }, { name: "Instagram" }, { name: "Website forms" }, { name: "Phone calls" }] },
  { title: "CRM", items: [{ name: "Zoho CRM" }, { name: "HubSpot" }, { name: "Salesforce" }, { name: "Google Sheets" }] },
  { title: "Lead sources", items: [{ name: "Property Finder" }, { name: "Bayut" }, { name: "Meta lead ads" }, { name: "Google Ads" }] },
  { title: "Calendars & automation", items: [{ name: "Google Calendar" }, { name: "Calendly" }, { name: "n8n" }, { name: "Make" }] },
];

export default function Home() {
  const audit = codedLive("/audit") ? "/audit" : "/contact";
  const industries = cardsFor("industries", "Industry");
  const useCases = cardsFor("use-cases", "Use case");
  const cases = cardsFor("case-studies", "Case study");
  const tools = cardsFor("tools", "Free tool");
  const software = cardsFor("software", "Software");
  const posts = latestPosts();

  return (
    <main id="main">
      <section className="pt-16 pb-7 max-md:pt-10">
        <div className="mx-auto max-w-site px-5 sm:px-8 xl:px-12">
          <p className="rise flex items-center gap-3.5 text-[11.5px] uppercase tracking-[0.08em] text-n-600 mono">
            <i className="h-[7px] w-[7px] rounded-full bg-ok shadow-[0_0_0_3px_oklch(0.62_0.15_150/0.18)]" />
            Done-for-you automation · Dubai · India
          </p>
          <div className="mt-[22px] grid items-end gap-[26px] xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-14">
            <h1 className="text-[clamp(44px,6vw,84px)] leading-none font-[640] tracking-[-0.028em] [font-stretch:85%] text-balance">
              Every enquiry answered. <span className="text-n-500">Every follow-up done.</span>
            </h1>
            <div className="rise [--i:1]">
              <p className="max-w-[30em] text-lead text-n-700 text-pretty">
                We connect WhatsApp, your forms and lead portals to your CRM, so each enquiry gets a reply in seconds and a follow-up until it books. Live in 14&nbsp;days, on accounts
                you own.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href={audit} className={btnPrimary}>
                  Get a free lead-leak audit
                </Link>
                <a href="#demo" className={btnSecondary}>
                  Watch one enquiry
                </a>
              </div>
              <p className="mt-5 flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13.5px] text-n-600">
                <span>— Before/after report at 30&nbsp;days</span>
                <span>— Month two free if reply time didn’t improve</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="demo" aria-labelledby="demo-h" className="rise scroll-mt-20 py-10 [--i:2]">
        <div className="mx-auto max-w-site px-5 sm:px-8 xl:px-12">
          <HeroDemo />
        </div>
      </section>

      <Section title="From missed enquiries to booked appointments" className="mt-12 border-t border-line pt-[88px]">
        <div className="grid gap-9 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] xl:gap-16">
          <p className="max-w-[28em] text-body text-n-700 text-pretty">
            No new software for your team to learn. We build on your WhatsApp number, your CRM or a Google Sheet, and your calendar, then hand you every login.
          </p>
          <ol>
            {STEPS.map((s) => (
              <li key={s.n} className="grid grid-cols-[40px_1fr] items-baseline gap-[18px] border-t border-line py-[22px] last:border-b md:grid-cols-[64px_1fr_auto]">
                <span className="text-[12px] text-accent-text mono">{s.n}</span>
                <div>
                  <h3 className="text-[19px] font-[600] tracking-[-0.012em] [font-stretch:92%]">{s.title}</h3>
                  <p className="mt-1 max-w-[34em] text-[15.5px] text-n-700 text-pretty">{s.text}</p>
                </div>
                <span className="whitespace-nowrap text-[11px] text-n-600 mono max-md:col-start-2">{s.when}</span>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section title="Works with what you already use" intro="We connect your existing accounts. You keep every login.">
        <WorksWith groups={INTEGRATIONS} />
      </Section>

      {industries.length ? (
        <Section id="industries" title="Automation for your industry" link={codedLive("/automation") ? { href: "/automation", label: "All industries" } : undefined}>
          <FeaturedList items={industries} similarLabel="More industries" />
        </Section>
      ) : null}

      {useCases.length ? (
        <Section id="use-cases" title="What we automate" link={codedLive("/use-cases") ? { href: "/use-cases", label: "All use cases" } : undefined}>
          <FeaturedList items={useCases} similarLabel="More use cases" />
        </Section>
      ) : null}

      {cases.length ? (
        <Section id="proof" title="Results for real clients" link={codedLive("/case-studies") ? { href: "/case-studies", label: "All case studies" } : undefined}>
          <FeaturedList items={cases} similarLabel="More results" />
        </Section>
      ) : null}

      {tools.length ? (
        <Section id="tools" title="Free tools, no sign-up" link={codedLive("/free-tools") ? { href: "/free-tools", label: "All free tools" } : undefined}>
          <FeaturedList items={tools} similarLabel="More free tools" />
        </Section>
      ) : null}

      {software.length ? (
        <Section id="software" title="Software we build" link={codedLive("/software") ? { href: "/software", label: "All software" } : undefined}>
          <FeaturedList items={software} similarLabel="More software" />
        </Section>
      ) : null}

      {posts.length ? (
        <Section id="blog" title="From the blog" link={codedLive("/blog") ? { href: "/blog", label: "All posts" } : undefined}>
          <FeaturedList items={posts} similarLabel="Recent posts" />
        </Section>
      ) : null}

      <CtaBand href={audit} />
    </main>
  );
}
