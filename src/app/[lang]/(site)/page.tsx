import Link from "next/link";
import { CtaBand, FeaturedList, Section, btnPrimary, btnSecondary } from "@/components/blocks";
import { HeroDemo } from "@/components/home/HeroDemo";
import { Integrations } from "@/components/home/Integrations";
import { Steps } from "@/components/home/Steps";
import { pageMetadata } from "@/seo/metadata";
import { site } from "@/seo/site";
import { cardsFor, latestPosts, titlesAfterFirst, visibleEntries } from "@/site/cards";
import { codedLive } from "@/site/nav";

export const metadata = pageMetadata({
  path: "/",
  seoTitle: `${site.name}: ${site.tagline}`,
  description: site.shortDescription,
  absoluteTitle: true,
});

export default function Home() {
  const audit = codedLive("/audit") ? "/audit" : "/contact";
  const industries = titlesAfterFirst(cardsFor("industries"));
  const useCases = titlesAfterFirst(cardsFor("use-cases", undefined, 4));
  const software = titlesAfterFirst(cardsFor("software", undefined, 4));
  const allOf = (c: Parameters<typeof visibleEntries>[0], noun: string, shown: number) => {
    const n = visibleEntries(c).length;
    return n > shown ? `All ${n} ${noun}` : `All ${noun}`;
  };
  const posts = latestPosts().map((c, i) => (i === 0 ? c : { ...c, kicker: undefined }));

  return (
    <main id="main">
      <section className="pt-12 pb-2 max-md:pt-8">
        <div className="mx-auto max-w-site px-5 sm:px-8 xl:px-12">
          <div className="grid items-center gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,560px)] xl:gap-16">
            <div>
              <h1 className="text-[clamp(44px,7vw,84px)] xl:text-[clamp(56px,calc((100vw-720px)/9.4),112px)] leading-[0.98] font-[640] tracking-[-0.028em] [font-stretch:85%]">
                Every enquiry answered. <span className="text-n-500 xl:block">Every <span className="whitespace-nowrap">follow-up</span> done.</span>
              </h1>
              <p className="mt-5 text-[15px] text-n-700">Done-for-you automation | Dubai | India</p>
            </div>
            <div className="rise [--i:1]">
              <p className="text-lead text-n-700 text-pretty">
                We connect your forms, ads and lead portals to WhatsApp and one Google Sheet, so each enquiry gets a reply in seconds and a <span className="whitespace-nowrap">follow-up</span> if nobody answered. Live in 14&nbsp;days, on accounts
                you own.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href={audit} className={btnPrimary}>
                  Get a free audit
                </Link>
                <a href="#demo" className={btnSecondary}>
                  Watch one enquiry
                </a>
              </div>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-n-700">
                {["Before/after report at 30\u00a0days", "Month two free if reply time didn\u2019t improve"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-accent" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="demo" aria-labelledby="demo-h" className="rise scroll-mt-20 pt-12 pb-10 [--i:2]">
        <div className="mx-auto max-w-site px-5 sm:px-8 xl:px-12">
          <HeroDemo />
        </div>
      </section>

      <Section title="From missed enquiries to booked appointments in 30 days" intro="We build on your WhatsApp number, a Google Sheet and n8n, Zapier or Make." className="pt-20">
        <Steps audit={audit} />
      </Section>

      <Section title="Works with what you already use" intro="Your enquiries already arrive somewhere. We connect those places to WhatsApp and one Google Sheet.">
        <Integrations />
      </Section>

      {industries.length ? (
        <Section id="industries" title="Automation for your industry" link={codedLive("/automation") ? { href: "/automation", label: allOf("industries", "industries", industries.length) } : undefined}>
          <FeaturedList items={industries} similarLabel="More industries" />
        </Section>
      ) : null}

      {useCases.length ? (
        <Section id="use-cases" title="What we automate" link={codedLive("/use-cases") ? { href: "/use-cases", label: allOf("use-cases", "use cases", useCases.length) } : undefined}>
          <FeaturedList items={useCases} similarLabel="More use cases" />
        </Section>
      ) : null}



      {software.length ? (
        <Section id="software" title="Software we build" link={codedLive("/software") ? { href: "/software", label: allOf("software", "software", software.length) } : undefined}>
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
