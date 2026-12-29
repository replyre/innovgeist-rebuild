import "server-only";
import { TOOL_TAGS } from "@/content/schema";
import { getEntry, type Entry } from "@/content/load";
import { visibleEntries } from "@/site/cards";

export type ToolTag = (typeof TOOL_TAGS)[number];

export const TAG_LABEL: Record<ToolTag, string> = { whatsapp: "WhatsApp", n8n: "n8n", zoho: "Zoho", "google-sheets": "Google Sheets", ai: "AI" };

export const POST_TYPE_LABEL = { guide: "Guide", comparison: "Comparison", pricing: "Pricing", news: "News", opinion: "Field notes" } as const;

export const TAG_INDEX_MIN = 3;

export const isToolTag = (t: string): t is ToolTag => (TOOL_TAGS as readonly string[]).includes(t);

export function posts(): Entry<"blog">[] {
  return (visibleEntries("blog") as Entry<"blog">[]).sort((a, b) => b.data.published.localeCompare(a.data.published));
}

export const postsTagged = (tag: ToolTag) => posts().filter((p) => p.data.tags.tool.includes(tag));

export const postsFor = (kind: "industry" | "useCase", slug: string) => posts().filter((p) => p.data.tags[kind].includes(slug) || p.data.moneyPage === slug);

export const usedTags = () => TOOL_TAGS.filter((t) => postsTagged(t).length > 0);

export const tagIndexable = (tag: ToolTag) => postsTagged(tag).filter((p) => p.data.status === "published" && !p.data.noindex).length >= TAG_INDEX_MIN;

export function moneyPageOf(p: Entry<"blog">) {
  return getEntry("industries", p.data.moneyPage) ?? getEntry("use-cases", p.data.moneyPage);
}

export function relatedPosts(p: Entry<"blog">, limit = 2) {
  const t = p.data.tags;
  const score = (o: Entry<"blog">) =>
    (o.data.moneyPage === p.data.moneyPage ? 3 : 0) +
    o.data.tags.industry.filter((x) => t.industry.includes(x)).length * 2 +
    o.data.tags.useCase.filter((x) => t.useCase.includes(x)).length * 2 +
    o.data.tags.tool.filter((x) => t.tool.includes(x)).length;
  return posts()
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({ o, s: score(o) }))
    .sort((a, b) => b.s - a.s || b.o.data.published.localeCompare(a.o.data.published))
    .slice(0, limit)
    .map((x) => x.o);
}
