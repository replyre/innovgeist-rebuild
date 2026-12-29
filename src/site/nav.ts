import "server-only";
import { getCollection, isVisible, type Entry } from "@/content/load";
import type { CollectionName } from "@/content/collections";
import { CODED, isCodedLive } from "@/seo/routes";
import { getData } from "@/content/data";
import { sortForList } from "./cards";

export type NavLink = { href: string; label: string; external?: boolean };
export type NavGroup = { title: string; links: NavLink[] };

const visible = (c: CollectionName) => (getCollection(c) as Entry[]).filter(isVisible);
const title = (e: Entry) => {
  const d = e.data as { industryName?: string; title?: string; name?: string };
  return d.industryName ?? d.name ?? d.title ?? e.slug;
};
const NAV_MAX = 6;
const linksOf = (c: CollectionName, max = NAV_MAX) => sortForList(visible(c)).slice(0, max).map((e) => ({ href: e.url, label: title(e) }));
const short = (label: string) => label.split(":")[0].split(", done for you")[0].split(" with ")[0].trim();
const shortLinksOf = (c: CollectionName, max = NAV_MAX) => linksOf(c, max).map((l) => ({ ...l, label: short(l.label) }));

export const codedLive = (path: string) => CODED.some((p) => p.path === path && isCodedLive(p));
const coded = (path: string, label: string): NavLink[] => (codedLive(path) ? [{ href: path, label }] : []);

export function headerNav() {
  const industries = shortLinksOf("industries");
  const useCases = shortLinksOf("use-cases");
  const automation: NavGroup[] = [
    { title: "By industry", links: industries },
    { title: "By use case", links: useCases },
  ].filter((g) => g.links.length);
  const resources: NavGroup[] = [{ title: "Resources", links: [...coded("/blog", "Blog"), ...coded("/research", "Research")] }].filter((g) => g.links.length);
  return {
    automation: automation.length || codedLive("/automation") ? { hub: codedLive("/automation") ? "/automation" : undefined, groups: automation } : undefined,
    links: [...coded("/free-tools", "Free tools"), ...(visible("case-studies").length ? coded("/case-studies", "Case studies") : []), ...coded("/software", "Software"), ...coded("/pricing", "Pricing")],
    resources: resources.length ? resources : undefined,
    company: [...coded("/about", "About"), ...coded("/contact", "Contact")],
    audit: codedLive("/audit") ? "/audit" : "/#audit",
  };
}

export function footerNav(): NavGroup[] {
  const ext = (href: string, label: string): NavLink => ({ href, label, external: true });
  const software = visible("software");
  const sw = (slug: string) => software.find((e) => e.slug === slug);
  const staylearn = sw("staylearn");
  const acaera = sw("acaera");
  return [
    { title: "Automation", links: [...shortLinksOf("industries"), ...coded("/automation", "Free templates")] },
    { title: "Use cases", links: [...shortLinksOf("use-cases"), ...coded("/use-cases", "All use cases")] },
    { title: "Free tools", links: [...shortLinksOf("tools"), ...coded("/free-tools", "All free tools")] },
    {
      title: "Company",
      links: [
        ...coded("/about", "About"),
        ...(visible("case-studies").length ? coded("/case-studies", "Case studies") : []),
        ...coded("/pricing", "Pricing"),
        ...coded("/blog", "Blog"),
        ...coded("/contact", "Contact"),
      ],
    },
    {
      title: "More from Innovgeist",
      links: [
        ext("https://invoice.innovgeist.com", "Invoice Studio"),
        staylearn ? { href: staylearn.url, label: "StayLearn" } : null,
        acaera ? { href: acaera.url, label: "Acaera" } : ext("https://acaera.in", "Acaera"),
        ext("https://web.innovgeist.com", "Websites"),
        ext("https://digidukaan.innovgeist.com", "DigiDukan"),
        ext("https://rakhisathi.innovgeist.com", "Rakhi Sathi"),
        ext("https://github.com/Innovgeist/seo-tool", "SEO Engine"),
      ].filter((l): l is NavLink => Boolean(l)),
    },
  ].filter((g) => g.links.length);
}

export function legalLinks(): NavLink[] {
  const legal = visible("legal").map((e) => ({ href: e.url, label: title(e) }));
  return legal;
}

export const siteFacts = () => getData("site");
