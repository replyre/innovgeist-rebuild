import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { MARKETS } from "./schema";

const DATA_DIR = path.join(process.cwd(), "data");

const market = z.enum(MARKETS);
const priceByMarket = z.record(market, z.number().nonnegative().nullable());

export const siteSchema = z
  .object({
    name: z.string().min(1),
    legalName: z.string().min(1),
    url: z.url(),
    tagline: z.string().min(1),
    shortDescription: z.string().max(160),
    description: z.string().min(1),
    email: z.email(),
    whatsapp: z.string().regex(/^\+\d{8,15}$/),
    foundingDate: z.string().regex(/^\d{4}$/),
    address: z.object({ locality: z.string(), region: z.string(), country: z.string().length(2) }).strict(),
    areaServed: z.array(z.string().length(2)),
    logo: z.string().startsWith("/"),
    sameAs: z.array(z.url()),
    indexNowKey: z.string().regex(/^[a-f0-9]{32}$/),
  })
  .strict();

export const pricingSchema = z
  .object({
    currencies: z.record(market, z.object({ code: z.string().length(3), symbol: z.string().min(1) }).strict()),
    defaultMarket: market,
    plans: z.array(
      z
        .object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          name: z.string().min(1),
          summary: z.string().min(1),
          free: z.boolean(),
          setup: priceByMarket,
          monthly: priceByMarket.nullable(),
          setupFrom: z.boolean().default(false),
          featured: z.boolean().default(false),
          note: z.string().min(1).optional(),
          features: z.array(z.string().min(1)).default([]),
          cta: z.object({ label: z.string().min(1), href: z.string().startsWith("/") }).strict().optional(),
        })
        .strict(),
    ),
    guarantee: z
      .object({ title: z.string().min(1), steps: z.array(z.object({ title: z.string().min(1), detail: z.string().min(1), day: z.string().min(1) }).strict()).min(2) })
      .strict()
      .nullable()
      .default(null),
    compare: z.array(z.object({ feature: z.string().min(1), values: z.record(z.string(), z.union([z.boolean(), z.string().min(1)])) }).strict()).default([]),
    paidToOthers: z.array(z.object({ item: z.string().min(1), detail: z.string().min(1) }).strict()).default([]),
    faqs: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) }).strict()).default([]),
  })
  .strict();

export const redirectsSchema = z.array(
  z
    .object({
      from: z.string().regex(/^\/[a-z0-9/-]*$/, "from must be a lowercase path"),
      to: z.string().regex(/^\/[a-z0-9/-]*$/, "to must be a lowercase path"),
    })
    .strict(),
);

export const glossarySchema = z.array(z.object({ term: z.string().min(1), avoid: z.array(z.string().min(1)) }).strict());
export const bannedSchema = z.array(z.string().min(1));

const files = {
  site: ["site.json", siteSchema],
  pricing: ["pricing.json", pricingSchema],
  redirects: ["redirects.json", redirectsSchema],
  glossary: ["glossary.json", glossarySchema],
  banned: ["banned-phrases.json", bannedSchema],
} as const;

type DataName = keyof typeof files;
export type DataOf<K extends DataName> = z.infer<(typeof files)[K][1]>;

export function readData<K extends DataName>(name: K): { data?: DataOf<K>; errors: string[] } {
  const [file, schema] = files[name];
  const full = path.join(DATA_DIR, file);
  if (!fs.existsSync(full)) return { errors: [`data/${file}: missing`] };
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (e) {
    return { errors: [`data/${file}: invalid JSON (${(e as Error).message})`] };
  }
  const res = schema.safeParse(raw);
  if (!res.success) return { errors: res.error.issues.map((i) => `data/${file} › ${i.path.join(".") || "(root)"}: ${i.message}`) };
  return { data: res.data as DataOf<K>, errors: [] };
}

export function getData<K extends DataName>(name: K): DataOf<K> {
  const { data, errors } = readData(name);
  if (!data) throw new Error(errors.join("\n"));
  return data;
}

export const DATA_NAMES = Object.keys(files) as DataName[];
