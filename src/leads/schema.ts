import { z } from "zod";

import { COUNTRY_CODES, INDUSTRIES, SOURCES } from "./options";

export { CONSENT_TEXT, CONSENT_VERSION, COUNTRY_CODES, INDUSTRIES, SOURCES } from "./options";

const enumOf = <T extends readonly { value: string }[]>(list: T) =>
  z.enum(list.map((x) => x.value) as [T[number]["value"], ...T[number]["value"][]]);

const utm = z
  .object({
    source: z.string().max(100).optional(),
    medium: z.string().max(100).optional(),
    campaign: z.string().max(150).optional(),
    term: z.string().max(150).optional(),
    content: z.string().max(150).optional(),
    gclid: z.string().max(200).optional(),
    fbclid: z.string().max(300).optional(),
  })
  .strict();

const touch = z
  .object({
    page: z.string().max(300),
    referrer: z.string().max(500).optional(),
    utm: utm.optional(),
    at: z.string().max(40).optional(),
  })
  .strict();

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .optional()
    .transform((v) => (v ? v : undefined));

export const leadInput = z
  .object({
    form: z.enum(["audit", "contact", "automation"]).default("audit"),
    name: z.string().trim().min(2, "Enter your name").max(80, "Keep your name under 80 characters"),
    business: optionalText(120),
    countryCode: z.enum(COUNTRY_CODES),
    phone: z
      .string()
      .transform((v) => v.replace(/[\s()-]/g, "").replace(/^0+/, ""))
      .pipe(z.string().regex(/^\d{6,13}$/, "Enter a WhatsApp number we can reach")),
    email: z
      .string()
      .trim()
      .max(200)
      .optional()
      .transform((v) => (v ? v.toLowerCase() : undefined))
      .pipe(z.email("Enter a valid email or leave it empty").optional()),
    industry: enumOf(INDUSTRIES),
    sources: z.array(enumOf(SOURCES)).max(SOURCES.length).default([]),
    website: optionalText(200),
    automation: optionalText(160),
    size: optionalText(60),
    message: optionalText(1500),
    consent: z.literal(true, "Tick the box so we can contact you"),
    company_url: z.string().max(500).optional(),
    startedAt: z.number().int().positive(),
    turnstileToken: z.string().max(4096).default(""),
    context: z
      .object({ page: z.string().max(300), referrer: z.string().max(500).optional(), utm: utm.optional(), firstTouch: touch.optional() })
      .strict(),
  })
  .strict()
  .superRefine((d, ctx) => {
    if (d.form !== "automation") return;
    if (!d.business || d.business.length < 2) ctx.addIssue({ code: "custom", path: ["business"], message: "Enter the name of your organisation" });
    if (!d.email) ctx.addIssue({ code: "custom", path: ["email"], message: "Enter your email so we can send the audit" });
  });

export type LeadInput = z.input<typeof leadInput>;
export type Lead = z.output<typeof leadInput>;

export type LeadResponse =
  | { ok: true; ref: string }
  | { ok: false; error: string; fields?: Partial<Record<keyof Lead, string>> };
