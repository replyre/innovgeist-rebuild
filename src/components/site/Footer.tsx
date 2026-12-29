import Link from "next/link";
import { localePath, type Locale } from "@/i18n/config";
import { CookieSettings } from "@/components/analytics/ConsentBanner";
import { Logo } from "@/components/brand/Logo";
import { gaId } from "@/site/analytics";
import { footerNav, legalLinks, siteFacts } from "@/site/nav";

const SOCIAL: { match: string; name: string; path: string }[] = [
  {
    match: "linkedin.com",
    name: "LinkedIn",
    path: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
  },
  {
    match: "instagram.com",
    name: "Instagram",
    path: "M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.45 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z",
  },
  {
    match: "github.com",
    name: "GitHub",
    path: "M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3Z",
  },
  { match: "youtube.com", name: "YouTube", path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" },
  { match: "x.com", name: "X", path: "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.48l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41Z" },
];

const socialOf = (url: string) => SOCIAL.find((s) => url.includes(s.match));

export function Footer({ lang }: { lang: Locale }) {
  const lp = (p: string) => localePath(lang, p);
  const site = siteFacts();
  const groups = footerNav();
  const wa = site.whatsapp.replace(/\D/g, "");
  return (
    <footer className="mt-24 border-t border-line bg-surface-2 pt-14 pb-7 text-small">
      <div className="mx-auto max-w-site px-5 sm:px-8 xl:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-[minmax(0,1.7fr)_repeat(5,minmax(0,1fr))] lg:gap-x-8">
          <div className="col-span-2 md:col-span-3 lg:col-span-1 lg:pe-6">
            <Link href={lp("/")} aria-label={`${site.name} home`}>
              <Logo />
            </Link>
            <p className="mt-4 max-w-[34ch] text-text-2">{site.tagline}</p>
            <address className="mt-5 grid gap-1.5 not-italic text-text-2">
              <span>
                {site.address.locality}, {site.address.region}, India
              </span>
              <a href={`mailto:${site.email}`} className="hover:text-text">
                {site.email}
              </a>
              <a href={`https://wa.me/${wa}`} className="hover:text-text">
                WhatsApp {site.whatsapp.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2")}
              </a>
            </address>
          </div>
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
        <div className="mt-12 flex flex-col-reverse gap-5 border-t border-line pt-6 text-[13px] text-text-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <span>
              © {new Date().getFullYear()} {site.legalName}
            </span>
            {legalLinks().map((l) => (
              <Link key={l.href} href={lp(l.href)} className="hover:text-text">
                {l.label}
              </Link>
            ))}
            {gaId() ? <CookieSettings /> : null}
          </div>
          <ul className="flex items-center gap-2">
            {site.sameAs.map((u) => {
              const s = socialOf(u);
              if (!s) return null;
              return (
                <li key={u}>
                  <a
                    href={u}
                    rel="me noopener"
                    aria-label={`${site.name} on ${s.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-text-2 shadow-edge transition-colors hover:bg-n-900 hover:text-white"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                      <path d={s.path} />
                    </svg>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
