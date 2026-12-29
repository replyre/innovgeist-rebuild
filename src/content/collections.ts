import type { z } from "zod";
import * as s from "./schema";

type Collection = {
  schema: z.ZodType;
  url: (slug: string) => string;
  hub?: string;
  words?: [number, number];
  nested?: boolean;
};

export const collections = {
  industries: { schema: s.industry, url: (x) => `/automation/${x}`, hub: "/automation", words: [1200, 2000] },
  "industry-automations": { schema: s.industryAutomation, url: (x) => `/automation/${x}`, hub: "/automation", words: [600, 2000], nested: true },
  "use-cases": { schema: s.useCase, url: (x) => `/use-cases/${x}`, hub: "/use-cases", words: [1200, 2000] },
  locations: { schema: s.location, url: (x) => `/${x}`, words: [900, 2000] },
  "case-studies": { schema: s.caseStudy, url: (x) => `/case-studies/${x}`, hub: "/case-studies" },
  templates: { schema: s.template, url: (x) => `/automation/templates/${x}`, hub: "/automation", words: [250, 2500] },
  tools: { schema: s.tool, url: (x) => `/free-tools/${x}`, hub: "/free-tools", words: [500, 900] },
  software: { schema: s.product, url: (x) => `/software/${x}`, hub: "/software" },
  products: { schema: s.product, url: (x) => `/products/${x}`, hub: "/products" },
  blog: { schema: s.blog, url: (x) => `/blog/${x}`, hub: "/blog", words: [1200, 2500] },
  research: { schema: s.research, url: (x) => `/research/${x}`, hub: "/research" },
  people: { schema: s.person, url: (x) => `/team/${x}` },
  legal: { schema: s.legal, url: (x) => `/${x}` },
} satisfies Record<string, Collection>;

export type CollectionName = keyof typeof collections;

export type EntryData<C extends CollectionName> = z.infer<(typeof collections)[C]["schema"]>;

export const COLLECTION_NAMES = Object.keys(collections) as CollectionName[];
