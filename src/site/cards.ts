import "server-only";
import type { CardItem } from "@/components/blocks";
import type { CollectionName } from "@/content/collections";
import { getCollection, isVisible, type Entry } from "@/content/load";

type D = { title: string; description: string; featured?: boolean; markets?: string[]; industryName?: string; name?: string; published?: string };

export function sortForList(entries: Entry[]) {
  return [...entries].sort((a, b) => {
    const x = a.data as D;
    const y = b.data as D;
    return (
      Number(Boolean(y.featured)) - Number(Boolean(x.featured)) ||
      Number(Boolean(y.markets?.includes("ae"))) - Number(Boolean(x.markets?.includes("ae"))) ||
      x.title.localeCompare(y.title)
    );
  });
}

export function visibleEntries(c: CollectionName) {
  return (getCollection(c) as Entry[]).filter(isVisible);
}

export function toCard(e: Entry, kicker?: string): CardItem {
  const d = e.data as D;
  return { href: e.url, title: d.industryName ?? d.title, text: d.description, kicker };
}

export function cardsFor(c: CollectionName, kicker?: string, limit = 7) {
  return sortForList(visibleEntries(c)).slice(0, limit).map((e) => toCard(e, kicker));
}

export function latestPosts(limit = 3) {
  return visibleEntries("blog")
    .sort((a, b) => String((b.data as D).published).localeCompare(String((a.data as D).published)))
    .slice(0, limit)
    .map((e) => toCard(e, "Blog"));
}
