import { after } from "next/server";
import { getEntry } from "@/content/load";
import { templateRequestsCollection, type DeliveryResult, type TemplateRequestDoc } from "@/leads/server/db";
import { leadEnv } from "@/leads/server/env";
import { clientIp, hashIp, verifyTurnstile } from "@/leads/server/security";
import { templateRequestInput, type TemplateRequestResponse } from "@/leads/templateRequest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_FILL_SECONDS = 2;
const MAX_PER_HOUR = 10;
const UNAVAILABLE = "We couldn't send it right now. Please try again in a few minutes, or email hello@innovgeist.com.";

const json = (body: TemplateRequestResponse, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function deliver(doc: TemplateRequestDoc): Promise<DeliveryResult> {
  const url = process.env.TEMPLATE_DELIVERY_URL?.trim();
  const secret = process.env.TEMPLATE_DELIVERY_SECRET?.trim();
  if (!url || !secret) return { ok: false, at: new Date(), error: "TEMPLATE_DELIVERY_URL or TEMPLATE_DELIVERY_SECRET not set" };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ secret, template: doc.template, title: doc.templateTitle, platform: doc.platform, email: doc.email, name: doc.name ?? "" }),
    redirect: "follow",
    signal: AbortSignal.timeout(25_000),
  });
  const text = await res.text();
  let body: { ok?: boolean; error?: string } = {};
  try {
    body = JSON.parse(text);
  } catch {
    body = { ok: false, error: `unexpected response ${res.status}` };
  }
  return { ok: Boolean(body.ok), at: new Date(), ...(body.ok ? {} : { error: (body.error ?? `HTTP ${res.status}`).slice(0, 300) }) };
}

export async function POST(request: Request) {
  const env = leadEnv();
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ ok: false, error: "Bad request" }, 415);
  if (Number(request.headers.get("content-length") ?? 0) > 10_000) return json({ ok: false, error: "Bad request" }, 413);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "Bad request" }, 400);
  }

  const parsed = templateRequestInput.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    return json({ ok: false, error: "Please check the highlighted fields.", fields }, 400);
  }
  const input = parsed.data;

  const entry = getEntry("templates", input.template);
  if (!entry) return json({ ok: false, error: "This template doesn't exist." }, 404);

  const fillSeconds = Math.round((Date.now() - input.startedAt) / 1000);
  if (input.company_url || fillSeconds < MIN_FILL_SECONDS) return json({ ok: true });

  if (!env.mongoUri || (!env.turnstileSecret && env.production)) {
    console.error("[template] not configured", { mongo: Boolean(env.mongoUri), turnstile: Boolean(env.turnstileSecret) });
    return json({ ok: false, error: UNAVAILABLE }, 503);
  }

  const ip = clientIp(request.headers);
  if (env.turnstileSecret) {
    const check = await verifyTurnstile(input.turnstileToken, ip);
    if (!check.ok) return json({ ok: false, error: "We couldn't confirm you're human. Please try again." }, 403);
  }

  const ipHash = hashIp(ip);
  let col;
  try {
    col = await templateRequestsCollection();
  } catch (err) {
    console.error("[template] database unavailable", (err as Error).message);
    return json({ ok: false, error: UNAVAILABLE }, 503);
  }

  if (ipHash) {
    const recent = await col.countDocuments({ ipHash, createdAt: { $gte: new Date(Date.now() - 3600_000) } });
    if (recent >= MAX_PER_HOUR) return json({ ok: false, error: "Too many requests. Please try again in an hour." }, 429);
  }

  const data = entry.data as { title: string; platform: string };
  const doc: TemplateRequestDoc = {
    template: input.template,
    templateTitle: data.title,
    platform: data.platform,
    email: input.email,
    ...(input.name ? { name: input.name } : {}),
    ...(input.phone && input.countryCode ? { phone: { countryCode: input.countryCode, national: input.phone, e164: `${input.countryCode}${input.phone}` } } : {}),
    page: input.page,
    createdAt: new Date(),
    ...(ipHash ? { ipHash } : {}),
    userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? undefined,
  };

  try {
    const res = await col.insertOne(doc);
    doc._id = res.insertedId;
  } catch (err) {
    console.error("[template] save failed", (err as Error).message);
    return json({ ok: false, error: UNAVAILABLE }, 503);
  }

  const queued = !process.env.TEMPLATE_DELIVERY_URL?.trim() || !process.env.TEMPLATE_DELIVERY_SECRET?.trim();

  after(async () => {
    let delivery: DeliveryResult;
    try {
      delivery = await deliver(doc);
    } catch (err) {
      delivery = { ok: false, at: new Date(), error: (err as Error).message.slice(0, 300) };
    }
    if (!delivery.ok) console.error("[template] delivery failed", doc.template, delivery.error);
    await col.updateOne({ _id: doc._id }, { $set: { delivery } });
  });

  return json({ ok: true, ...(queued ? { queued: true } : {}) });
}
