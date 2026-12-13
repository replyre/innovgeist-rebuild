import { Logo } from "@/components/brand/Logo";
import { pageMetadata } from "@/seo/metadata";
import { site } from "@/seo/site";

export const metadata = pageMetadata({
  path: "/",
  seoTitle: `${site.name}: ${site.tagline}`,
  description: site.shortDescription,
  absoluteTitle: true,
});

export default function Home() {
  return (
    <main id="main" className="mx-auto max-w-site px-7 py-24">
      <Logo />
      <p className="mt-10 text-label uppercase text-text-3 mono">Redesign in progress</p>
      <h1 className="mt-4 max-w-[14em] text-display font-[640] [font-stretch:85%] text-balance">
        Every enquiry answered. <span className="text-n-500">Every follow-up done.</span>
      </h1>
      <p className="mt-6 max-w-[30em] text-lead text-text-2">
        Base layout for the new innovgeist.com. Tokens, fonts and logo are wired in; pages come in T4.5.
      </p>
    </main>
  );
}
