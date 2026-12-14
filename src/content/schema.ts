import { z } from "zod";

export const MARKETS = ["ae", "in", "uk", "ca", "us"] as const;
export const TOOL_TAGS = ["whatsapp", "n8n", "zoho", "google-sheets", "ai"] as const;

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be a lowercase slug (a-z, 0-9, hyphens)");
const isoDate = z.iso.date();
const text = z.string().trim().min(1);
const wordRange = (min: number, max: number) =>
  text.refine((s) => words(s) >= min && words(s) <= max, { message: `must be ${min}–${max} words` });

const faq = z.object({ q: text, a: text }).strict();

const source = z
  .object({
    title: text,
    url: z.url(),
    publisher: text,
    date: isoDate,
  })
  .strict();

const video = z
  .object({
    youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/, "must be an 11-character YouTube id"),
    title: text,
    durationSec: z.number().int().positive(),
    transcript: z.string().trim().min(200, "transcript is required with a video (at least 200 characters)"),
  })
  .strict();

const workflowStep = z.union([
  z.object({ trigger: text }).strict(),
  z.object({ action: text }).strict(),
]);
const workflow = z
  .array(workflowStep)
  .min(3)
  .max(7)
  .refine((steps) => "trigger" in steps[0], { message: "the first step must be a trigger" });

export const page = z.object({
  title: text.max(90),
  seoTitle: text.max(60, "seoTitle must be 60 characters or fewer"),
  description: text.min(120, "description must be 120–160 characters").max(160, "description must be 120–160 characters"),
  primaryKeyword: text,
  secondaryKeywords: z.array(text).max(8).default([]),
  answer: wordRange(40, 70),
  markets: z.array(z.enum(MARKETS)).min(1),
  author: slug,
  reviewedBy: slug.optional(),
  published: isoDate,
  updated: isoDate,
  reviewEvery: z.enum(["30d", "90d", "180d", "365d"]),
  status: z.enum(["draft", "review", "published"]),
  faqs: z.array(faq).max(8).default([]),
  sources: z.array(source).default([]),
  ogImage: z.string().startsWith("/content/").optional(),
  video: video.optional(),
  noindex: z.boolean().default(false),
  featured: z.boolean().default(false),
  draftedBy: z.literal("engine").optional(),
  ogHeadline: text.refine((v) => words(v) <= 8, "ogHeadline must be 8 words or fewer").optional(),
});

const needsFaqs = <T extends { faqs: unknown[] }>(d: T, ctx: z.RefinementCtx) => {
  if (d.faqs.length < 3) ctx.addIssue({ code: "custom", path: ["faqs"], message: "needs 3–8 FAQs" });
};

const titleDetail = z.object({ title: text, detail: text }).strict();

export const industry = page
  .extend({
    industryName: text,
    painPoints: z.array(titleDetail).min(3).max(5),
    useCases: z.array(slug).min(3, "an industry needs at least 3 use cases").max(5),
    tools: z.array(slug).min(1).max(2),
    locations: z.array(slug).default([]),
    caseStudies: z.array(slug).default([]),
    softwareWorksWith: z.array(text).default([]),
    leadSources: z.array(z.object({ name: text, via: text.max(70), markets: z.array(z.enum(MARKETS)).optional() }).strict()).max(9).default([]),
    compliance: z.array(z.object({ market: z.enum(MARKETS), note: text, sourceUrl: z.url() }).strict()).default([]),
    workflow,
    ogThread: z.object({ message: text.max(70), reply: text.max(90), log: z.array(text.max(40)).length(2), buyer: text.max(24).optional(), agent: text.max(24).optional(), interest: text.max(40).optional() }).strict().optional(),
  })
  .strict()
  .superRefine(needsFaqs);

export const useCase = page
  .extend({
    problem: text,
    ogBefore: text.max(40).optional(),
    industries: z.array(slug).min(2, "a use case needs at least 2 industries"),
    relatedUseCases: z.array(slug).min(1).max(3),
    tool: slug.optional(),
    workflow,
    stack: z.array(text).min(1),
    whatYouGet: z.array(text).min(4).max(8),
    measuredBy: z.array(text).min(1),
    offer: slug.optional(),
  })
  .strict()
  .superRefine(needsFaqs);

export const location = page
  .extend({
    place: text,
    country: z.enum(MARKETS),
    currency: z.enum(["AED", "INR", "GBP", "CAD", "USD"]),
    industries: z.array(slug).min(1),
    useCases: z.array(slug).min(1),
    localRules: z.array(z.object({ note: text, sourceUrl: z.url() }).strict()).default([]),
    servedFrom: text,
  })
  .strict()
  .superRefine(needsFaqs);

export const caseStudy = page
  .extend({
    client: text,
    clientPermission: z.enum(["named", "anonymous"]),
    permissionRef: text.optional(),
    industry: slug,
    useCases: z.array(slug).min(1),
    market: z.enum(MARKETS),
    period: text,
    results: z
      .array(z.object({ metric: text, before: z.union([z.number(), text]), after: z.union([z.number(), text]), unit: z.string(), measuredHow: text }).strict())
      .default([]),
    testimonial: z.object({ quote: text, name: text, role: text, permissionRef: text }).strict().optional(),
  })
  .strict()
  .superRefine((d, ctx) => {
    if (d.clientPermission === "named" && !d.permissionRef)
      ctx.addIssue({ code: "custom", path: ["permissionRef"], message: 'clientPermission "named" needs permissionRef (where the written OK is kept)' });
  });

export const tool = page
  .extend({
    toolType: z.enum(["interactive", "templates", "external"]),
    component: text.optional(),
    externalUrl: z.url().optional(),
    leadsTo: slug,
    templates: z.array(z.object({ title: text, text: text, useWhen: text }).strict()).optional(),
    howTo: z.array(text).min(3).max(6),
  })
  .strict()
  .superRefine((d, ctx) => {
    needsFaqs(d, ctx);
    if (d.toolType === "interactive" && !d.component) ctx.addIssue({ code: "custom", path: ["component"], message: "interactive tools need component" });
    if (d.toolType === "external" && !d.externalUrl) ctx.addIssue({ code: "custom", path: ["externalUrl"], message: "external tools need externalUrl" });
    if (d.toolType === "templates" && !d.templates?.length) ctx.addIssue({ code: "custom", path: ["templates"], message: "template tools need templates" });
  });

export const product = page
  .extend({
    productName: text,
    externalUrl: z.url().optional(),
    audience: text,
    features: z.array(titleDetail).min(1),
    screenshots: z.array(z.object({ src: z.string().startsWith("/content/"), alt: text }).strict()).default([]),
    demoUrl: z.url().optional(),
    productStatus: z.enum(["live", "pilot", "prototype"]),
    applicationCategory: text.default("BusinessApplication"),
    operatingSystem: text.default("Web"),
  })
  .strict();

export const blog = page
  .extend({
    postType: z.enum(["guide", "comparison", "pricing", "news", "opinion"]),
    moneyPage: slug,
    tool: slug.optional(),
    cover: z.object({ src: z.string().startsWith("/content/"), alt: text }).strict().optional(),
    ogDiagram: z.array(text.max(24)).min(2).max(4).optional(),
    tags: z
      .object({
        industry: z.array(slug).default([]),
        useCase: z.array(slug).default([]),
        tool: z.array(z.enum(TOOL_TAGS)).default([]),
      })
      .strict()
      .default({ industry: [], useCase: [], tool: [] }),
  })
  .strict()
  .superRefine((d, ctx) => {
    needsFaqs(d, ctx);
    if (d.postType === "pricing" && d.reviewEvery !== "30d")
      ctx.addIssue({ code: "custom", path: ["reviewEvery"], message: 'pricing posts must use reviewEvery "30d"' });
  });

export const research = page
  .extend({
    methodology: text,
    sampleSize: z.number().int().positive(),
    fieldworkPeriod: text,
    dataset: z.string().startsWith("/content/"),
    keyFindings: z.array(text).min(3).max(7),
    limitations: text,
    ogStat: z.object({ value: text.max(8), label: text.max(40) }).strict().optional(),
    ogChart: z.array(z.object({ label: text.max(14), value: z.number().nonnegative() }).strict()).min(2).max(5).optional(),
  })
  .strict();

export const person = z
  .object({
    name: text,
    role: text,
    description: text.max(160).optional(),
    bio: wordRange(80, 150),
    photo: z.string().startsWith("/content/"),
    photoAlt: text,
    sameAs: z.array(z.url()).default([]),
    expertise: z.array(text).min(1),
    updated: isoDate,
    status: z.enum(["draft", "review", "published"]),
  })
  .strict();

export const legal = z
  .object({
    title: text.max(90),
    seoTitle: text.max(60),
    description: text.min(120).max(160),
    published: isoDate,
    updated: isoDate,
    status: z.enum(["draft", "review", "published"]),
  })
  .strict();

export type Page = z.infer<typeof page>;
export type Industry = z.infer<typeof industry>;
export type UseCase = z.infer<typeof useCase>;
export type Location = z.infer<typeof location>;
export type CaseStudy = z.infer<typeof caseStudy>;
export type Tool = z.infer<typeof tool>;
export type Product = z.infer<typeof product>;
export type Blog = z.infer<typeof blog>;
export type Research = z.infer<typeof research>;
export type Person = z.infer<typeof person>;
export type Legal = z.infer<typeof legal>;

export { words };
