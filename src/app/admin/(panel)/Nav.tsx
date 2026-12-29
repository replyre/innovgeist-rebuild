"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const LIVE = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/templates", label: "Template requests" },
];
const LATER = ["Blog", "Team", "Settings"];

export function Nav() {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <nav aria-label="Admin" className="grid gap-0.5">
      {LIVE.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={active(l.href) ? "page" : undefined}
          className={cn("rounded-m px-3 py-2 text-small transition-colors", active(l.href) ? "bg-surface font-[560] text-text shadow-edge" : "text-text-2 hover:bg-surface-2")}
        >
          {l.label}
        </Link>
      ))}
      <p className="mt-5 px-3 text-label uppercase text-text-3 mono">Later</p>
      {LATER.map((l) => (
        <span key={l} className="cursor-default px-3 py-2 text-small text-text-dim">
          {l}
        </span>
      ))}
    </nav>
  );
}
