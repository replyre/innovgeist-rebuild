"use client";

import { usePathname } from "next/navigation";
import { DEFAULT_LOCALE, ENABLED_LOCALES, LOCALE_META, localePath, type Locale } from "@/i18n/config";

export function LanguageSwitch({ lang, className }: { lang: Locale; className?: string }) {
  const pathname = usePathname();
  if (ENABLED_LOCALES.length < 2) return null;
  const base = lang === DEFAULT_LOCALE ? pathname : pathname.replace(new RegExp(`^/${lang}(?=/|$)`), "") || "/";
  return (
    <nav aria-label="Language" className={className}>
      <ul className="flex items-center gap-1 text-caption">
        {ENABLED_LOCALES.map((l) => (
          <li key={l}>
            <a
              href={localePath(l, base)}
              hrefLang={LOCALE_META[l].htmlLang}
              lang={LOCALE_META[l].htmlLang}
              aria-current={l === lang ? "true" : undefined}
              className="rounded-s px-2 py-1 text-text-2 hover:text-text aria-[current]:bg-surface aria-[current]:text-text aria-[current]:shadow-ring"
            >
              {LOCALE_META[l].native}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
