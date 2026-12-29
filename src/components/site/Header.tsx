import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { headerNav } from "@/site/nav";
import { localePath, type Locale } from "@/i18n/config";
import { LanguageSwitch } from "./LanguageSwitch";
import { MobileMenu } from "./MobileMenu";
import { NavMenu } from "./NavMenu";

export function Header({ lang }: { lang: Locale }) {
  const nav = headerNav();
  const lp = (p: string) => localePath(lang, p);
  const mobileGroups = [...(nav.automation?.groups ?? []), ...(nav.resources ?? [])];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[oklch(0.992_0.003_85/0.92)] backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto flex h-[60px] max-w-site items-center gap-8 px-5 sm:px-8 xl:px-12">
        <Link href={lp("/")} aria-label="Innovgeist home" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-[14.5px] lg:flex">
          {nav.automation ? <NavMenu lang={lang} label="Automation" groups={nav.automation.groups} hub={nav.automation.hub} /> : null}
          {nav.links.map((l) => (
            <Link key={l.href} href={lp(l.href)} className="py-1.5 text-text-2 transition-colors hover:text-text">
              {l.label}
            </Link>
          ))}
          {nav.resources ? <NavMenu lang={lang} label="Resources" groups={nav.resources} /> : null}
          {nav.company.map((l) => (
            <Link key={l.href} href={lp(l.href)} className="py-1.5 text-text-2 transition-colors hover:text-text">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2.5">
          <LanguageSwitch lang={lang} className="hidden sm:block" />
          <Link
            href={lp(nav.audit)}
            className="hidden h-10 items-center rounded-m bg-accent px-4 text-[14.5px] font-[560] text-white transition-colors hover:bg-accent-hover sm:inline-flex"
          >
            Get a free audit
          </Link>
          <MobileMenu lang={lang} groups={mobileGroups} links={[...nav.links, ...nav.company]} audit={nav.audit} />
        </div>
      </div>
    </header>
  );
}
