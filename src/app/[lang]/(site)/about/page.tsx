import Link from "next/link";
import { BuiltFlows, CaseImage, CaseStudy, ClientWall, LogoTile, MoreWork, SiteShots, StatGrid, Testimonials } from "@/components/about";
import { CtaBand, PageOpening, Section, btnPrimary, btnSecondary } from "@/components/blocks";
import { Avatar } from "@/components/blog";
import type { Entry } from "@/content/load";
import { TestimonialVideos } from "@/components/about/TestimonialVideos";
import { JsonLd, breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { ORG_ID, absoluteUrl } from "@/seo/site";
import { visibleEntries } from "@/site/cards";

export const metadata = pageMetadata({
  path: "/about",
  seoTitle: "About Innovgeist: our work, clients and automations",
  description:
    "Innovgeist is an automation and software company from Lucknow, India. Since 2024 we have built automations, websites, stores and internal platforms for 20+ clients in India, the US and the UAE.",
});

const STATS = [
  { value: "20+", label: "Clients in India, the US and the UAE" },
  { value: "30+", label: "Workflows automated for clients" },
  { value: "25+", label: "Websites and Shopify stores built" },
  { value: "2024", label: "Founded in Lucknow, India" },
];

const FLOWS = [
  {
    icon: "user",
    title: "Lead capture and routing",
    text: "Every form entry is cleaned into one record and sent to the right inbox, sheet or WhatsApp in seconds, so no lead waits in a form nobody checks.",
    stack: ["n8n", "Google Sheets", "Gmail", "WhatsApp"],
  },
  {
    icon: "chart",
    title: "Lead research and scoring",
    text: "Manual lead research became a scored, ranked queue that refreshes on its own. Hours of desk work now take minutes.",
    stack: ["n8n", "AI", "Google Sheets"],
    client: "EntryBridge",
  },
  {
    icon: "table",
    title: "One operations platform",
    text: "Spreadsheets and three separate SaaS tools replaced by one internal platform that runs academic operations end to end.",
    stack: ["MongoDB", "Node.js", "Apps Script"],
    client: "Acaera",
  },
  {
    icon: "message",
    title: "Campaigns that trigger themselves",
    text: "WhatsApp, SMS and email messages that go out when a customer does something, wired straight into the store or app.",
    stack: ["WhatsApp", "Gmail", "n8n", "Zapier"],
  },
  {
    icon: "user",
    title: "Members, approvals and reminders in one app",
    text: "Applications, member records, subscriptions and event invites moved out of Airtable into one application that approves, invites and reminds on its own.",
    stack: ["Web app", "Gmail", "Google Calendar"],
    client: "Commons by Whiskora",
  },
  {
    icon: "file",
    title: "Instant quotes",
    text: "A lead describes the job, AI drafts an itemised quote, it is logged to a sheet and emailed while the interest is still warm.",
    stack: ["AI", "Apps Script", "Google Sheets", "Gmail"],
  },
];

const HOW = [
  {
    title: "We measure first",
    detail: "Before changing anything we look at how you reply, follow up and deliver today, so there is a number to beat.",
  },
  {
    title: "You talk to the builders",
    detail: "No account managers passing messages. The people writing your workflows are the people on your calls.",
  },
  {
    title: "It runs on your accounts",
    detail: "Your WhatsApp number, your Google Sheets, your server. If you ever stop working with us, everything stays with you.",
  },
  {
    title: "We stay after launch",
    detail: "We check the numbers again, fix what breaks and keep improving as you grow.",
  },
];

const SHOW_VIDEO_TESTIMONIALS = false;

export default function AboutPage() {
  const team = (visibleEntries("people") as Entry<"people">[]).sort((a, b) => a.data.name.localeCompare(b.data.name));
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/about", label: "About" },
        ]}
        title="We build the systems that keep a business running"
        answer="Innovgeist is a small team of developers, automation engineers and designers in Lucknow, India. Since 2024 we have built automations, websites, online stores and internal platforms for growing brands in India, the US and the UAE."
        align="stretch"
        actions={
          <>
            <Link href="/audit" className={btnPrimary}>
              Get a free audit
            </Link>
            <Link href="#work" className={btnSecondary}>
              See our work
            </Link>
          </>
        }
        visual={<StatGrid stats={STATS} />}
      />

      <Section id="clients" title="Companies we have worked with">
        <ClientWall />
      </Section>

      <Section id="work" title="Selected work" intro="Three clients, three different problems, each taken from idea to a live system by the same team.">
        <div>
          <CaseStudy
            name="Commons by Whiskora"
            tag="Community · Website · Member platform"
            lede="A members' club that runs from one app, not Airtable."
            text="Commons is a curated community for women. Its team ran applications, members, subscriptions and event invites by hand in Airtable. We built the website people see and one application behind it, so approvals, subscriptions, invites and reminders run on their own and the team manages every member from a single dashboard."
            points={["Website, waitlist and member login", "Applications approved in one place", "Subscriptions, invites and reminders", "Dashboard to see and manage members"]}
            story={{
              href: "/blog/building-commons-by-whiskora",
              label: "Read how we built it",
            }}
            href={{
              url: "https://www.commonsbywhiskora.com/",
              label: "Visit commonsbywhiskora.com",
            }}
            visual={<CaseImage src="/images/about/commons-home.webp" alt="Commons by Whiskora website home page" />}
          />
          <CaseStudy
            flip
            name="Space.Labs"
            tag="Tech · Custom website · Lead generation"
            lede="A site that wins trust with clients abroad."
            text="Space.Labs works with clients around the world and needed a site that shows its products properly and brings in enquiries. We designed and built it from scratch, with a B2B enquiry flow behind it."
            points={["Fully custom build", "B2B enquiry forms and funnel", "Works in every browser", "Built for phones first"]}
            href={{
              url: "https://www.space-labs.in/",
              label: "Visit space-labs.in",
            }}
            visual={<CaseImage src="/images/about/spacelabs-hero.webp" alt="Space.Labs website hero" />}
          />
          <CaseStudy
            name="Kull"
            tag="Cloud · AWS consolidation"
            lede="Five vendors, one setup, no downtime."
            text="Kull's stack was spread over five vendors: separate hosting, a VPS backend, Cloudinary for media and an extra CDN. That meant five invoices and three deploy pipelines. We mapped every request and billing line, then moved everything into one AWS setup while the live site kept running."
            points={["5 vendors moved into 1 AWS setup", "One console, one bill, one pipeline", "No downtime during the move", "Cloud bill down in month one"]}
            href={{ url: "https://www.kullapp.in", label: "Visit kullapp.in" }}
            visual={<LogoTile src="/images/about/kull-mark.webp" alt="Kull logo" />}
          />
        </div>
      </Section>

      <Section
        id="automations"
        title="Automations we have built for clients"
        intro="A website is half the system. The other half is the work that should happen on its own."
        link={{ href: "/automation", label: "Browse all automations" }}
      >
        <BuiltFlows flows={FLOWS} />
      </Section>

      <Section id="more" title="More of our work">
        <MoreWork
          items={[
            {
              logo: "acaera",
              name: "Acaera",
              tag: "EdTech platform",
              text: "The academic operating system that keeps colleges ready for accreditation, all year.",
              href: "/software/acaera",
            },
            {
              logo: "entrybridge",
              name: "EntryBridge",
              tag: "Lead intelligence",
              text: "Lead research and scoring that used to take hours, now automated and ranked.",
            },
            {
              logo: "digidukaan",
              name: "DigiDukaan",
              tag: "Store builder",
              text: "A tool that gets local shops selling online with a QR code storefront.",
              href: "/software/digidukan",
            },
            {
              name: "Connect India Japan",
              tag: "Community platform",
              text: "Jobs, business listings and an admin panel in one platform linking India and Japan.",
            },
          ]}
        />
        <div className="mt-10">
          <h3 className="text-h4 font-[600]">Live sites we have shipped</h3>
          <div className="mt-4">
            <SiteShots
              sites={[
                {
                  name: "Space.Labs",
                  host: "space-labs.in",
                  img: "/images/about/site-spacelabs.webp",
                  url: "https://www.space-labs.in/",
                },
                {
                  name: "Commons by Whiskora",
                  host: "commonsbywhiskora.com",
                  img: "/images/about/site-commons.webp",
                  url: "https://www.commonsbywhiskora.com/",
                },
                {
                  name: "Madie",
                  host: "madie.es",
                  img: "/images/about/site-madie.webp",
                },
                {
                  name: "ShieldWear",
                  host: "shieldwear-website.vercel.app",
                  img: "/images/about/site-shieldwear.webp",
                  url: "https://shieldwear-website.vercel.app/",
                },
              ]}
            />
          </div>
        </div>
      </Section>

      <Section id="testimonials" title="What clients say">
        <Testimonials
          lead={{
            quote: "The future isn't something we wait for. It's something we build. Innovgeist gets that: precision, integrity and bold thinking, all the way through.",
            name: "Dhruv Mohan",
            role: "Founder & CEO, Space.Labs",
            logo: "spacelabs",
          }}
          quotes={[
            {
              quote: "Worked with Innovgeist to build structured systems that improved process clarity and operational efficiency across teams.",
              name: "Shreya Gupta",
              role: "Sales Lead, Growth Agency",
            },
            {
              quote: "Collaborated with Innovgeist to translate requirements into a reliable system designed to support scale and long-term use.",
              name: "Akshat Gupta",
              role: "Founder, Education Startup",
            },
            {
              quote: "They built a platform that genuinely bridges two nations: jobs, business listings and admin, all in one. Speed and clarity throughout.",
              name: "Connect India Japan",
              role: "Founder-led initiative",
            },
          ]}
        />
        {SHOW_VIDEO_TESTIMONIALS ? (
          <>
            <h3 className="mt-12 mb-5 text-h3 font-[620] [font-stretch:90%]">In their own words</h3>
            <TestimonialVideos
              items={[
                {
                  src: "/videos/testimonials/akshat-gupta.mp4",
                  poster: "/videos/testimonials/akshat-gupta.webp",
                  name: "Akshat Gupta",
                  role: "Founder, Education Startup",
                  durationSec: 49,
                },
                {
                  src: "/videos/testimonials/juhi-choksi.mp4",
                  poster: "/videos/testimonials/juhi-choksi.webp",
                  name: "Juhi Choksi",
                  role: "Founder, Juhi Choksi",
                  durationSec: 68,
                },
                {
                  src: "/videos/testimonials/shreya-gupta.mp4",
                  poster: "/videos/testimonials/shreya-gupta.webp",
                  name: "Shreya Gupta",
                  role: "Sales Lead, Growth Agency",
                  durationSec: 41,
                },
              ]}
            />
          </>
        ) : null}
      </Section>

      <Section id="how" title="How we work">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW.map((s, i) => (
            <li key={s.title} className="rounded-l bg-surface-2 p-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-[14px] font-[640] text-accent-text shadow-edge">{i + 1}</span>
              <p className="mt-4 text-h4 font-[600]">{s.title}</p>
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

      <CtaBand title="Want this built for your business?" text={`Tell us what eats your team's time. We'll show you what to automate first.`} href="/audit" label="Get a free audit" />
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
          {
            "@type": "AboutPage",
            "@id": `${absoluteUrl("/about")}#webpage`,
            url: absoluteUrl("/about"),
            name: "About Innovgeist",
            about: { "@id": ORG_ID },
          },
        ]}
      />
    </main>
  );
}
