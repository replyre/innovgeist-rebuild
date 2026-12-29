import { getData } from "@/content/data";
import type { Entry } from "@/content/load";
import { getEntry } from "@/content/load";
import type { Blog, CaseStudy, Industry, IndustryAutomation, Location, Page, Person, Product, Research, Template, Tool, UseCase } from "@/content/schema";
import { absoluteUrl, ORG_ID, site, SITE_URL, WEBSITE_ID } from "./site";
import fs from "node:fs";
import path from "node:path";
import { ogPath } from "./og";

const photoExists = (src: string) => fs.existsSync(path.join(process.cwd(), "public", src));

type Thing = Record<string, unknown>;

const COUNTRY: Record<string, string> = { ae: "AE", in: "IN", uk: "GB", ca: "CA", us: "US" };
const SECTION: Partial<Record<Entry["collection"], [string, string]>> = {
  industries: ["Automation", "/automation"],
  templates: ["Automation", "/automation"],
  "use-cases": ["Use cases", "/use-cases"],
  "case-studies": ["Case studies", "/case-studies"],
  tools: ["Free tools", "/free-tools"],
  software: ["Software", "/software"],
  products: ["Products", "/products"],
  blog: ["Blog", "/blog"],
  research: ["Research", "/research"],
  people: ["Team", "/about"],
};

const personId = (slug: string) => `${absoluteUrl(`/team/${slug}`)}#person`;
const pageId = (path: string) => `${absoluteUrl(path)}#webpage`;

export function organizationLd(): Thing {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: site.name,
    legalName: site.legalName,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: absoluteUrl(site.logo) },
    description: site.description,
    email: site.email,
    foundingDate: site.foundingDate,
    address: { "@type": "PostalAddress", addressLocality: site.address.locality, addressRegion: site.address.region, addressCountry: site.address.country },
    areaServed: site.areaServed.map((c) => ({ "@type": "Country", name: c })),
    contactPoint: [{ "@type": "ContactPoint", contactType: "sales", email: site.email, telephone: site.whatsapp, availableLanguage: ["en", "hi"] }],
    sameAs: site.sameAs,
  };
}

export function websiteLd(): Thing {
  return { "@type": "WebSite", "@id": WEBSITE_ID, url: SITE_URL, name: site.name, description: site.shortDescription, publisher: { "@id": ORG_ID }, inLanguage: "en" };
}

export function breadcrumbLd(items: { name: string; path: string }[]): Thing {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(items[items.length - 1].path)}#breadcrumb`,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function faqLd(path: string, faqs: { q: string; a: string }[]): Thing | null {
  if (!faqs.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function offersFor(planId: string | undefined, markets: string[]): Thing[] {
  if (!planId) return [];
  const pricing = getData("pricing");
  const plan = pricing.plans.find((p) => p.id === planId);
  if (!plan) return [];
  return markets.flatMap((m) => {
    const price = plan.setup[m as keyof typeof plan.setup];
    if (price === null || price === undefined) return [];
    return [{ "@type": "Offer", name: plan.name, price, priceCurrency: pricing.currencies[m as keyof typeof pricing.currencies].code, eligibleRegion: { "@type": "Country", name: COUNTRY[m] }, seller: { "@id": ORG_ID } }];
  });
}

export function breadcrumbsFor(e: Entry): { name: string; path: string }[] {
  const d = e.data as { title?: string; name?: string; industryName?: string; place?: string; productName?: string };
  const name = d.industryName ?? d.place ?? d.productName ?? d.name ?? d.title ?? e.slug;
  if (e.collection === "industry-automations") {
    const ind = getEntry("industries", (e.data as IndustryAutomation).industry);
    const short = (d.title ?? e.slug).split(":")[0].split(" with ")[0];
    return [{ name: "Home", path: "/" }, { name: "Automation", path: "/automation" }, ...(ind ? [{ name: ind.data.industryName.split(/[:,]/)[0], path: ind.url }] : []), { name: short, path: e.url }];
  }
  const sec = SECTION[e.collection];
  return [{ name: "Home", path: "/" }, ...(sec ? [{ name: sec[0], path: sec[1] }] : []), { name, path: e.url }];
}

export function entryJsonLd(e: Entry): Thing[] {
  const url = absoluteUrl(e.url);
  const crumbs = breadcrumbLd(breadcrumbsFor(e));

  if (e.collection === "people") {
    const p = e.data as Person;
    const person: Thing = { "@type": "Person", "@id": personId(e.slug), name: p.name, jobTitle: p.role, description: p.bio, ...(photoExists(p.photo) ? { image: absoluteUrl(p.photo) } : {}), url, sameAs: p.sameAs, knowsAbout: p.expertise, worksFor: { "@id": ORG_ID } };
    return [{ "@type": "ProfilePage", "@id": pageId(e.url), url, name: p.name, mainEntity: { "@id": personId(e.slug) }, dateModified: p.updated, breadcrumb: { "@id": crumbs["@id"] }, isPartOf: { "@id": WEBSITE_ID } }, person, crumbs];
  }
  if (e.collection === "legal") {
    const l = e.data as { title: string; description: string; updated: string; published: string };
    return [{ "@type": "WebPage", "@id": pageId(e.url), url, name: l.title, description: l.description, datePublished: l.published, dateModified: l.updated, isPartOf: { "@id": WEBSITE_ID } }, crumbs];
  }

  const p = e.data as Page;
  const author = getEntry("people", p.author ?? "");
  const authorRef = author ? { "@id": personId(author.slug) } : { "@id": ORG_ID };
  const webPage: Thing = {
    "@type": "WebPage",
    "@id": pageId(e.url),
    url,
    name: p.title,
    description: p.description,
    datePublished: p.published,
    dateModified: p.updated,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    breadcrumb: { "@id": crumbs["@id"] },
    ...(p.reviewedBy ? { reviewedBy: { "@id": personId(p.reviewedBy) } } : {}),
    primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(p.ogImage ?? ogPath(e)), width: 1200, height: 630 },
  };
  const faq = faqLd(e.url, p.faqs);
  const video = p.video
    ? {
        "@type": "VideoObject",
        name: p.video.title,
        description: p.description,
        uploadDate: p.published,
        duration: `PT${p.video.durationSec}S`,
        transcript: p.video.transcript,
        ...(p.video.src
          ? { thumbnailUrl: absoluteUrl(p.video.poster ?? ""), contentUrl: absoluteUrl(p.video.src) }
          : { thumbnailUrl: `https://i.ytimg.com/vi/${p.video.youtubeId}/hqdefault.jpg`, embedUrl: `https://www.youtube-nocookie.com/embed/${p.video.youtubeId}` }),
      }
    : null;
  const out: (Thing | null)[] = [webPage, crumbs];
  const authorNode: Thing | null = author ? { "@type": "Person", "@id": personId(author.slug), name: author.data.name, url: absoluteUrl(author.url), jobTitle: author.data.role, worksFor: { "@id": ORG_ID } } : null;
  if (["blog", "case-studies", "research"].includes(e.collection)) out.push(authorNode);

  switch (e.collection) {
    case "industries":
    case "industry-automations":
    case "use-cases":
    case "locations": {
      const d = e.data as Industry | IndustryAutomation | UseCase | Location;
      const offer = "offer" in d ? d.offer : "follow-up-engine";
      const offers = offersFor(offer, p.markets);
      out.push({
        "@type": "Service",
        "@id": `${url}#service`,
        name: p.title,
        serviceType: "industryName" in d ? `${d.industryName} automation` : p.title,
        description: p.answer,
        provider: { "@id": ORG_ID },
        areaServed: ("country" in d ? [d.country] : p.markets).map((m) => ({ "@type": "Country", name: COUNTRY[m] })),
        url,
        ...(offers.length ? { offers } : {}),
      });
      out.push(faq, video);
      break;
    }
    case "tools": {
      const d = e.data as Tool;
      out.push(
        d.toolType === "templates"
          ? { "@type": "CreativeWork", "@id": `${url}#tool`, name: p.title, description: p.answer, isAccessibleForFree: true, author: { "@id": ORG_ID }, url }
          : { "@type": "SoftwareApplication", "@id": `${url}#tool`, name: p.title, description: p.answer, applicationCategory: "BusinessApplication", operatingSystem: "Web", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" }, url: d.externalUrl ?? url, publisher: { "@id": ORG_ID } },
        faq,
      );
      break;
    }
    case "templates": {
      const d = e.data as Template;
      out.push(
        {
          "@type": "SoftwareSourceCode",
          "@id": `${url}#template`,
          name: p.title,
          description: p.answer,
          programmingLanguage: d.platform === "n8n" ? "n8n workflow (JSON)" : "Google Apps Script (JavaScript)",
          license: d.license === "MIT" ? "https://opensource.org/licenses/MIT" : "https://www.apache.org/licenses/LICENSE-2.0",
          isAccessibleForFree: true,
          author: { "@id": ORG_ID },
          url,
        },
        faq,
      );
      break;
    }
    case "software":
    case "products": {
      const d = e.data as Product;
      out.push({ "@type": "SoftwareApplication", "@id": `${url}#software`, name: d.productName, description: p.answer, applicationCategory: d.applicationCategory, operatingSystem: d.operatingSystem, url: d.externalUrl ?? url, publisher: { "@id": ORG_ID }, ...(d.screenshots.length ? { screenshot: d.screenshots.map((s) => absoluteUrl(s.src)) } : {}) });
      out.push(faq);
      break;
    }
    case "blog": {
      const d = e.data as Blog;
      out.push({
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: p.title,
        description: p.description,
        datePublished: p.published,
        dateModified: p.updated,
        author: authorRef,
        publisher: { "@id": ORG_ID },
        mainEntityOfPage: { "@id": pageId(e.url) },
        keywords: [p.primaryKeyword, ...p.secondaryKeywords].join(", "),
        articleSection: d.postType,
        image: absoluteUrl(p.ogImage ?? ogPath(e)),
        ...(p.sources.length ? { citation: p.sources.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url, publisher: s.publisher })) } : {}),
      });
      out.push(faq, video);
      break;
    }
    case "case-studies": {
      const d = e.data as CaseStudy;
      out.push({ "@type": "Article", "@id": `${url}#article`, headline: p.title, description: p.description, datePublished: p.published, dateModified: p.updated, author: authorRef, publisher: { "@id": ORG_ID }, mainEntityOfPage: { "@id": pageId(e.url) }, about: d.client });
      break;
    }
    case "research": {
      const d = e.data as Research;
      out.push({ "@type": "Article", "@id": `${url}#article`, headline: p.title, description: p.description, datePublished: p.published, dateModified: p.updated, author: authorRef, publisher: { "@id": ORG_ID } });
      out.push({ "@type": "Dataset", "@id": `${url}#dataset`, name: p.title, description: p.answer, url, creator: { "@id": ORG_ID }, temporalCoverage: d.fieldworkPeriod, measurementTechnique: d.methodology, isAccessibleForFree: true, distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: absoluteUrl(d.dataset) } });
      break;
    }
  }
  return out.filter((x): x is Thing => x !== null);
}

export function collectionLd(path: string, name: string, description: string, items: { href: string; title: string }[]): Thing {
  const url = absoluteUrl(path);
  return {
    "@type": "CollectionPage",
    "@id": pageId(path),
    url,
    name,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(it.href), name: it.title })) },
  };
}

export function JsonLd({ data }: { data: Thing[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
