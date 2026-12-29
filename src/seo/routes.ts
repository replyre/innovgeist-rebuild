import { getCollection, isVisible, type Entry } from "@/content/load";
import type { CollectionName } from "@/content/collections";
import { getData } from "@/content/data";

export type SitemapName = "pages" | "automation" | "use-cases" | "tools" | "blog";

export type CodedPage = { path: string; name: string; sitemap: SitemapName; updated: string; live: boolean; requires?: CollectionName; needsPrices?: boolean };

export const CODED: CodedPage[] = [
  { path: "/", name: "Home", sitemap: "pages", updated: "2026-12-13", live: true },
  { path: "/automation", name: "Automation", sitemap: "automation", updated: "2026-12-13", live: true, requires: "industries" },
  { path: "/use-cases", name: "Use cases", sitemap: "use-cases", updated: "2026-12-13", live: true, requires: "use-cases" },
  { path: "/free-tools", name: "Free tools", sitemap: "tools", updated: "2026-12-13", live: true, requires: "tools" },
  { path: "/blog", name: "Blog", sitemap: "blog", updated: "2026-12-14", live: true, requires: "blog" },
  { path: "/pricing", name: "Pricing", sitemap: "pages", updated: "2026-12-14", live: true, needsPrices: true },
  { path: "/audit", name: "Free audit", sitemap: "pages", updated: "2026-12-13", live: true },
  { path: "/case-studies", name: "Case studies", sitemap: "pages", updated: "2026-12-14", live: true, requires: "case-studies" },
  { path: "/software", name: "Software", sitemap: "pages", updated: "2026-12-14", live: true, requires: "software" },
  { path: "/products", name: "Products", sitemap: "pages", updated: "2026-12-14", live: true, requires: "products" },
  { path: "/research", name: "Research", sitemap: "pages", updated: "2026-12-14", live: true, requires: "research" },
  { path: "/about", name: "About", sitemap: "pages", updated: "2026-12-14", live: true },
  { path: "/contact", name: "Contact", sitemap: "pages", updated: "2026-12-13", live: true },
];

const SITEMAP_OF: Record<CollectionName, SitemapName> = {
  industries: "automation",
  locations: "automation",
  templates: "automation",
  "industry-automations": "automation",
  "use-cases": "use-cases",
  tools: "tools",
  blog: "blog",
  "case-studies": "pages",
  software: "pages",
  products: "pages",
  research: "pages",
  people: "pages",
  legal: "pages",
};

const pricesSet = () => getData("pricing").plans.some((p) => !p.free && Object.values(p.setup).some((v) => typeof v === "number"));

export const isCodedLive = (p: CodedPage) => p.live && (!p.needsPrices || pricesSet()) && (!p.requires || (getCollection(p.requires) as Entry[]).some(isVisible));

export const SITEMAPS: SitemapName[] = ["pages", "automation", "use-cases", "tools", "blog"];

export type IndexedUrl = { path: string; updated: string; entry?: Entry };

export function publishedEntries(): Entry[] {
  return (Object.keys(SITEMAP_OF) as CollectionName[])
    .flatMap((c) => getCollection(c) as Entry[])
    .filter((e) => (e.data as { status: string }).status === "published" && !(e.data as { noindex?: boolean }).noindex);
}

export function urlsFor(name: SitemapName): IndexedUrl[] {
  const coded = CODED.filter((p) => p.sitemap === name && p.live && (!p.needsPrices || pricesSet()) && (!p.requires || (getCollection(p.requires) as Entry[]).some((e) => (e.data as { status: string }).status === "published"))).map((p) => ({ path: p.path, updated: p.updated }));
  const content = publishedEntries()
    .filter((e) => SITEMAP_OF[e.collection] === name)
    .map((e) => ({ path: e.url, updated: (e.data as { updated: string }).updated, entry: e }));
  const tags = name === "blog" ? tagUrls(content.map((c) => c.entry)) : [];
  return [...coded, ...content, ...tags].sort((a, b) => a.path.localeCompare(b.path));
}

function tagUrls(entries: Entry[]): IndexedUrl[] {
  const byTag = new Map<string, string[]>();
  for (const e of entries) {
    const d = e.data as { tags?: { tool?: string[] }; updated: string };
    for (const t of d.tags?.tool ?? []) byTag.set(t, [...(byTag.get(t) ?? []), d.updated]);
  }
  return [...byTag].filter(([, dates]) => dates.length >= 3).map(([t, dates]) => ({ path: `/blog/tag/${t}`, updated: dates.sort().at(-1)! }));
}
