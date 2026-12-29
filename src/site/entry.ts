import "server-only";
import type { Metadata } from "next";
import type { CardItem, Crumb } from "@/components/blocks";
import type { CollectionName } from "@/content/collections";
import { getCollection, getEntry, type Entry } from "@/content/load";
import { breadcrumbsFor } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { ogPath } from "@/seo/og";
import { photoFor } from "./cards";

type D = { title: string; seoTitle: string; description: string; ogImage?: string; author?: string; reviewedBy?: string; noindex?: boolean; industryName?: string; name?: string };

export const slugParams = (c: CollectionName) => () => getCollection(c).map((e) => ({ slug: e.slug }));

export function entryOr404<C extends CollectionName>(c: C, slug: string) {
  return getEntry(c, slug);
}

export function entryMetadata(e: Entry): Metadata {
  const d = e.data as D;
  const meta = pageMetadata({ path: e.url, seoTitle: d.seoTitle, description: d.description, ogImage: d.ogImage ?? (e.collection === "legal" ? undefined : ogPath(e)) });
  return d.noindex ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export function crumbsFor(e: Entry): Crumb[] {
  return breadcrumbsFor(e).map((c) => ({ href: c.path, label: c.name }));
}

export function reviewerOf(e: Entry) {
  const d = e.data as D;
  const p = getEntry("people", d.reviewedBy ?? d.author ?? "");
  return p ? { name: p.data.name, href: p.url } : { name: "the Innovgeist team", href: "/about" };
}

export function linked<C extends CollectionName>(c: C, slugs: string[]): Entry<C>[] {
  return slugs.map((s) => getEntry(c, s)).filter((e): e is Entry<C> => Boolean(e));
}

export function card(e: Entry, kicker?: string): CardItem {
  const d = e.data as D;
  return { href: e.url, title: d.industryName ?? d.name ?? d.title, text: d.description, kicker, image: photoFor(e.collection, e) };
}

export const label = (e: Entry) => {
  const d = e.data as D;
  return d.industryName ?? d.name ?? d.title;
};
