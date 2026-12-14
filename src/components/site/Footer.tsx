import Link from "next/link";
import { localePath, type Locale } from "@/i18n/config";
import { CookieSettings } from "@/components/analytics/ConsentBanner";
import { gaId } from "@/site/analytics";
import { footerNav, legalLinks, siteFacts } from "@/site/nav";

const SOCIAL: Record<string, string> = { "linkedin.com": "LinkedIn", "instagram.com": "Instagram", "github.com": "GitHub", "youtube.com": "YouTube", "x.com": "X" };
const socialName = (url: string) => Object.entries(SOCIAL).find(([d]) => url.includes(d))?.[1] ?? new URL(url).hostname;

export function Footer({ lang }: { lang: Locale }) {
  const lp = (p: string) => localePath(lang, p);
  const site = siteFacts();
  const groups = footerNav();
  return (
    <footer className="mt-24 border-t border-line bg-surface-2 pt-14 pb-7 text-small">
      <div className="mx-auto max-w-site px-5 sm:px-8 xl:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-3 lg:grid-cols-6">
          {groups.map((g) => (
            <div key={g.title}>
              <h2 className="mb-3 text-label uppercase text-text-3 mono">{g.title}</h2>
              <ul className="grid gap-2 text-text-2">
                {g.links.map((l) => (
                  <li key={l.href}>
                    {l.external ? (
                      <a href={l.href} className="hover:text-text">
                        {l.label}
                      </a>
                    ) : (
                      <Link href={lp(l.href)} className="hover:text-text">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-11 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5 text-[13px] text-text-3">
          <span>© {new Date().getFullYear()} {site.legalName}</span>
          <span>
            {site.address.locality}, India
          </span>
          <a href={`mailto:${site.email}`} className="hover:text-text">
            {site.email}
          </a>
          {legalLinks().map((l) => (
            <Link key={l.href} href={lp(l.href)} className="hover:text-text">
              {l.label}
            </Link>
          ))}
          {gaId() ? <CookieSettings /> : null}
          {site.sameAs.map((u) => (
            <a key={u} href={u} rel="me noopener" className="hover:text-text">
              {socialName(u)}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
