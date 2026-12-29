import { isAdmin } from "@/admin/auth";
import { exportLeads, parseFilters } from "@/admin/leads";

export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  const s = v === undefined || v === null ? "" : v instanceof Date ? v.toISOString() : String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Not found", { status: 404 });
  const sp = Object.fromEntries(new URL(request.url).searchParams);
  const leads = await exportLeads(parseFilters(sp));
  const head = ["ref", "created_at", "status", "name", "business", "whatsapp", "email", "industry", "sources", "website", "automation", "size", "message", "form", "page", "utm_source", "utm_medium", "utm_campaign", "first_page", "first_utm_source", "first_referrer", "notes"];
  const rows = leads.map((l) => [
    l.ref, l.createdAt, l.status, l.name, l.business, l.phone.e164, l.email, l.industry, l.sources.join("|"), l.website, l.automation, l.size, l.message, l.form,
    l.context.page, l.context.utm?.source, l.context.utm?.medium, l.context.utm?.campaign,
    l.context.firstTouch?.page, l.context.firstTouch?.utm?.source, l.context.firstTouch?.referrer,
    (l.notes ?? []).map((n) => n.text).join(" / "),
  ]);
  const csv = "﻿" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="innovgeist-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
