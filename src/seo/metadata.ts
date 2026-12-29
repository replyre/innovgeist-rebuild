import type { Metadata } from "next";
import { absoluteUrl, isIndexable, site } from "./site";

export type PageMeta = {
  path: string;
  seoTitle: string;
  description: string;
  ogImage?: string;
  type?: "website" | "article" | "profile";
  published?: string;
  updated?: string;
  noindex?: boolean;
  absoluteTitle?: boolean;
};

const TITLE_MAX = 60;
const SUFFIX = ` | ${site.name}`;

export function pageMetadata(p: PageMeta): Metadata {
  const url = absoluteUrl(p.path);
  const index = isIndexable() && !p.noindex;
  const images = p.ogImage ? [{ url: absoluteUrl(p.ogImage), width: 1200, height: 630, alt: p.seoTitle }] : undefined;
  return {
    title: p.absoluteTitle || p.seoTitle.length + SUFFIX.length > TITLE_MAX ? { absolute: p.seoTitle } : p.seoTitle,
    description: p.description,
    alternates: { canonical: url },
    robots: index ? { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } : { index: false, follow: false },
    openGraph: {
      type: p.type ?? "website",
      url,
      siteName: site.name,
      title: p.seoTitle,
      description: p.description,
      locale: "en",
      ...(images ? { images } : {}),
      ...(p.type === "article" && p.published ? { publishedTime: p.published, modifiedTime: p.updated ?? p.published } : {}),
    },
    twitter: { card: "summary_large_image", title: p.seoTitle, description: p.description, ...(images ? { images: images.map((i) => i.url) } : {}) },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.tagline}`, template: `%s${SUFFIX}` },
  description: site.shortDescription,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  formatDetection: { telephone: false, email: false, address: false },
  robots: isIndexable() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", siteName: site.name, locale: "en", url: site.url, title: `${site.name}: ${site.tagline}`, description: site.shortDescription },
  twitter: { card: "summary_large_image" },
};
