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
    youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/, "must be an 11-character YouTube id").optional(),
    src: z.string().regex(/^\/videos\/[a-z0-9-]+\.mp4$/, "must be /videos/<name>.mp4").optional(),
    poster: z.string().regex(/^\/videos\/[a-z0-9-]+\.(jpg|webp)$/, "must be /videos/<name>.jpg or .webp").optional(),
    srcMobile: z.string().regex(/^\/videos\/[a-z0-9-]+\.mp4$/, "must be /videos/<name>.mp4").optional(),
    posterMobile: z.string().regex(/^\/videos\/[a-z0-9-]+\.(jpg|webp)$/, "must be /videos/<name>.jpg or .webp").optional(),
    title: text,
    durationSec: z.number().int().positive(),
    transcript: z.string().trim().min(200, "transcript is required with a video (at least 200 characters)"),
  })
  .strict()
  .refine((v) => Boolean(v.youtubeId) !== Boolean(v.src), { message: "give either youtubeId or src" })
  .refine((v) => !v.src || v.poster, { message: "a self-hosted video needs a poster", path: ["poster"] })
  .refine((v) => !v.srcMobile || (v.src && v.posterMobile), { message: "srcMobile needs src and posterMobile", path: ["srcMobile"] });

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
  author: slug.optional(),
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

const leadSources = z.array(z.object({ name: text, via: text.max(70), markets: z.array(z.enum(MARKETS)).optional() }).strict()).max(9).default([]);
const ogThread = z
  .object({ message: text.max(70), reply: text.max(90), log: z.array(text.max(40)).length(2), buyer: text.max(24).optional(), agent: text.max(24).optional(), interest: text.max(40).optional() })
  .strict()
  .optional();

const demoStep = z.union([
  z.object({ log: text.max(60), at: text.max(8).optional() }).strict(),
  z.object({ biz: text.max(170), buttons: z.array(text.max(22)).max(3).optional(), at: text.max(8).optional() }).strict(),
  z.object({ them: text.max(110), at: text.max(8).optional() }).strict(),
]);
export const demo = z
  .object({ contact: text.max(30), side: text.max(40), steps: z.array(demoStep).min(4).max(10) })
  .strict()
  .superRefine((d, ctx) => {
    if (!d.steps.some((s) => "log" in s)) ctx.addIssue({ code: "custom", message: "demo needs at least one log step" });
    if (!d.steps.some((s) => "biz" in s || "them" in s)) ctx.addIssue({ code: "custom", message: "demo needs at least one chat step" });
  })
  .optional();

export const industry = page
  .extend({
    industryName: text,
    painPoints: z.array(z.object({ title: text, detail: text, area: text.max(30).optional() }).strict()).min(3).max(14),
    keyFacts: z.array(z.object({ value: text.max(16), label: text.max(120), source: z.number().int().min(1) }).strict()).max(4).default([]),
    dayTimeline: z
      .array(
        z
          .object({
            time: z.string().regex(/^\d{2}:\d{2}$/, "use HH:MM"),
            title: text.max(50),
            channel: z.enum(["whatsapp", "sheet", "email", "calendar", "form"]),
            lines: z.array(text.max(70)).min(1).max(3),
            automation: slug.optional(),
          })
          .strict(),
      )
      .max(8)
      .default([]),
    moreAutomations: z.array(z.object({ area: text.max(30), title: text.max(80), detail: text.max(220) }).strict()).max(60).default([]),
    useCases: z.array(slug).min(1, "an industry needs at least 1 use case"),
    tools: z.array(slug).min(1).max(2),
    locations: z.array(slug).default([]),
    caseStudies: z.array(slug).default([]),
    softwareWorksWith: z.array(text).default([]),
    leadSources,
    compliance: z.array(z.object({ market: z.enum(MARKETS), note: text, sourceUrl: z.url() }).strict()).default([]),
    workflow,
    ogThread,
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
    leadSources,
    ogThread,
    demo,
    whatYouGet: z.array(text).min(4).max(8),
    measuredBy: z.array(text).min(1),
    offer: slug.optional(),
  })
  .strict()
  .superRefine(needsFaqs);

export const industryAutomation = page
  .extend({
    industry: slug,
    category: text.max(30),
    basedOn: slug.optional(),
    problem: text,
    workflow,
    stack: z.array(text).min(1),
    leadSources,
    ogThread,
    demo,
    ogBefore: text.max(40).optional(),
    whatYouGet: z.array(text).min(3).max(8),
    measuredBy: z.array(text).min(1),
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
    leadSources,
    ogThread,
  })
  .strict()
  .superRefine(needsFaqs);

export const caseStudy = page
  .extend({
    client: text,
    clientPermission: z.enum(["named", "anonymous"]),
    permissionRef: text.optional(),
    industry: slug.optional(),
    sector: text.optional(),
    useCases: z.array(slug).default([]),
    market: z.enum(MARKETS),
    period: text.optional(),
    logo: z.string().regex(/^\/images\/case-studies\/[a-z0-9-]+\.(webp|png|svg)$/).optional(),
    logoMark: z.boolean().default(false),
    shot: z.object({ src: z.string().regex(/^\/images\/[a-z0-9/-]+\.(webp|jpg|png)$/), alt: text }).strict().optional(),
    website: z.url().optional(),
    stack: z.array(text).max(8).default([]),
    results: z
      .array(z.object({ metric: text, before: z.union([z.number(), text]), after: z.union([z.number(), text]), unit: z.string(), measuredHow: text }).strict())
      .default([]),
    testimonial: z.object({ quote: text, name: text, role: text, permissionRef: text }).strict().optional(),
  })
  .strict()
  .superRefine((d, ctx) => {
    if (d.clientPermission === "named" && !d.permissionRef)
      ctx.addIssue({ code: "custom", path: ["permissionRef"], message: 'clientPermission "named" needs permissionRef (where the written OK is kept)' });
    if (!d.industry === !d.sector) ctx.addIssue({ code: "custom", path: ["industry"], message: "give either industry (an industry page slug) or sector (free text)" });
  });

export const tool = page
  .extend({
    toolType: z.enum(["interactive", "templates", "external"]),
    component: text.optional(),
    externalUrl: z.url().optional(),
    openLabel: text.max(30).optional(),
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

export const TEMPLATE_PLATFORMS = ["apps-script", "n8n"] as const;

export const template = page
  .extend({
    platform: z.enum(TEMPLATE_PLATFORMS),
    category: slug,
    needs: z.array(text).min(1).max(8),
    setupMinutes: z.number().int().positive().max(240),
    difficulty: z.enum(["easy", "medium"]),
    license: z.enum(["MIT", "Apache-2.0"]),
    credit: text,
    sourceUrl: z.url().optional(),
    leadsTo: slug.optional(),
    related: z.array(slug).max(4).default([]),
  })
  .strict();

export const product = page
  .extend({
    productName: text,
    externalUrl: z.url().optional(),
    audience: text,
    features: z.array(titleDetail).min(1),
    screenshots: z.array(z.object({ src: z.string().regex(/^\/(content|images)\//, "must start with /content/ or /images/"), alt: text }).strict()).default([]),
    demoUrl: z.url().optional(),
    productStatus: z.enum(["live", "pilot", "prototype"]),
    applicationCategory: text.default("BusinessApplication"),
    operatingSystem: text.default("Web"),
  })
  .strict();

const sourceRefs = z.array(z.number().int().min(1)).max(6).default([]);
const blockId = z.string().regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and hyphens");

export const blogHero = z.discriminatedUnion("type", [
  z.object({ type: z.literal("image"), src: z.string().regex(/^\/(images|content)\//, "put the image under public/images/blog/"), alt: text }).strict(),
  z
    .object({
      type: z.literal("bars"),
      title: text.max(60),
      note: text.max(140).optional(),
      max: z.number().positive().optional(),
      sources: sourceRefs,
      rows: z.array(z.object({ label: text.max(24), logo: text.max(40).optional(), value: z.number().nonnegative(), display: text.max(28) }).strict()).min(2).max(5),
    })
    .strict(),
  z.object({ type: z.literal("flow") }).strict(),
  z.object({ type: z.literal("html"), src: z.string().regex(/^\/blog-heroes\/[a-z0-9-]+\.html$/, "put the file in public/blog-heroes/<name>.html"), title: text.max(80), ratio: z.enum(["4/3", "16/10", "1/1"]).default("4/3") }).strict(),
]);

export const blogChart = z
  .object({
    id: blockId,
    title: text.max(90),
    note: text.max(200).optional(),
    sources: sourceRefs,
    series: z.array(z.object({ label: text.max(24), logo: text.max(40).optional() }).strict()).min(1).max(5),
    groups: z.array(z.object({ label: text.max(30), values: z.array(z.number().nonnegative()).min(1).max(5), display: z.array(text.max(28)).max(5).optional() }).strict()).min(1).max(6),
  })
  .strict()
  .superRefine((c, ctx) => {
    for (const g of c.groups) {
      if (g.values.length !== c.series.length) ctx.addIssue({ code: "custom", message: `chart "${c.id}": group "${g.label}" needs ${c.series.length} values, one per series` });
      if (g.display && g.display.length !== g.values.length) ctx.addIssue({ code: "custom", message: `chart "${c.id}": group "${g.label}" display needs one label per value` });
    }
  });

export const blogComparison = z
  .object({
    id: blockId,
    note: text.max(240).optional(),
    sources: sourceRefs,
    columns: z.array(z.object({ name: text.max(30), logo: text.max(40).optional() }).strict()).min(2).max(5),
    rows: z.array(z.object({ label: text.max(40), cells: z.array(text.max(90)), best: z.number().int().min(0).optional(), bestLabel: text.max(20).optional() }).strict()).min(1).max(14),
  })
  .strict()
  .superRefine((c, ctx) => {
    for (const r of c.rows) {
      if (r.cells.length !== c.columns.length) ctx.addIssue({ code: "custom", message: `comparison "${c.id}": row "${r.label}" needs ${c.columns.length} cells` });
      if (r.best !== undefined && r.best >= c.columns.length) ctx.addIssue({ code: "custom", message: `comparison "${c.id}": row "${r.label}" best must be 0 to ${c.columns.length - 1}` });
    }
  });

export const blog = page
  .extend({
    postType: z.enum(["guide", "comparison", "pricing", "news", "opinion"]),
    moneyPage: slug,
    tool: slug.optional(),
    cover: z.object({ src: z.string().startsWith("/content/"), alt: text }).strict().optional(),
    hero: blogHero.optional(),
    charts: z.array(blogChart).max(6).default([]),
    comparisons: z.array(blogComparison).max(6).default([]),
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
export type IndustryAutomation = z.infer<typeof industryAutomation>;
export type Location = z.infer<typeof location>;
export type CaseStudy = z.infer<typeof caseStudy>;
export type Tool = z.infer<typeof tool>;
export type Template = z.infer<typeof template>;
export type Product = z.infer<typeof product>;
export type Blog = z.infer<typeof blog>;
export type Research = z.infer<typeof research>;
export type Person = z.infer<typeof person>;
export type Legal = z.infer<typeof legal>;

export { words };
