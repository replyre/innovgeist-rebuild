"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavGroup, NavLink } from "@/site/nav";
import { localePath, type Locale } from "@/i18n/config";
import { LanguageSwitch } from "./LanguageSwitch";

export function MobileMenu({ lang, groups, links, audit }: { lang: Locale; groups: NavGroup[]; links: NavLink[]; audit: string }) {
  const lp = (p: string) => localePath(lang, p);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className="grid h-10 w-10 place-items-center rounded-m lg:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <div id="mobile-menu" hidden={!open} className="fixed inset-x-0 top-[60px] bottom-0 z-40 overflow-y-auto bg-bg px-5 sm:px-8 pt-6 pb-10 lg:hidden">
        {groups.map((g) => (
          <div key={g.title} className="mb-6">
            <p className="mb-2 text-label uppercase text-text-3 mono">{g.title}</p>
            <ul className="grid gap-1">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={lp(l.href)} className="block py-1.5 text-body">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <ul className="grid gap-1 border-t border-line pt-5">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={lp(l.href)} className="block py-1.5 text-body font-[560]">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center gap-3">
          <LanguageSwitch lang={lang} />
          <Link href={lp(audit)} className="inline-flex h-11 flex-1 items-center justify-center rounded-m bg-accent px-5 text-small font-[560] text-white">
            Get a free audit
          </Link>
        </div>
      </div>
    </>
  );
}
