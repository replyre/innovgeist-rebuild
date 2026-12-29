import { z } from "zod";
import { COUNTRY_CODES } from "./options";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);

export const templateRequestInput = z
  .object({
    template: slug,
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(200)
      .pipe(z.email("Enter a valid email so we can send the template")),
    name: z
      .string()
      .trim()
      .max(80, "Keep your name under 80 characters")
      .optional()
      .transform((v) => (v ? v : undefined)),
    countryCode: z.enum(COUNTRY_CODES).optional(),
    phone: z
      .string()
      .optional()
      .transform((v) => (v ? v.replace(/[\s()-]/g, "").replace(/^0+/, "") : undefined))
      .pipe(z.string().regex(/^\d{6,13}$/, "Enter a valid number or leave it empty").optional()),
    company_url: z.string().max(500).optional(),
    startedAt: z.number().int().positive(),
    turnstileToken: z.string().max(4096).default(""),
    page: z.string().max(300),
  })
  .strict();

export type TemplateRequestInput = z.input<typeof templateRequestInput>;

export type TemplateRequestResponse = { ok: true; queued?: boolean } | { ok: false; error: string; fields?: Partial<Record<"email" | "name" | "phone", string>> };
