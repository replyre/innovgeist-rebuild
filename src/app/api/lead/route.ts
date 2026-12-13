import { after } from "next/server";
import { CONSENT_TEXT, CONSENT_VERSION, leadInput, type LeadResponse } from "@/leads/schema";
import { leadsCollection, type LeadDoc } from "@/leads/server/db";
import { leadEnv } from "@/leads/server/env";
import { failedChannels, notifyLead } from "@/leads/server/notify";
import { clientIp, hashIp, newRef, verifyTurnstile } from "@/leads/server/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_FILL_SECONDS = 3;
const MAX_PER_HOUR = 5;

const json = (body: LeadResponse, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const UNAVAILABLE = "The form is unavailable right now. Please message us on WhatsApp instead.";

export async function POST(request: Request) {
  const env = leadEnv();
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ ok: false, error: "Bad request" }, 415);
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) return json({ ok: false, error: "Bad request" }, 413);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "Bad request" }, 400);
  }

  const parsed = leadInput.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    return json({ ok: false, error: "Please check the highlighted fields.", fields }, 400);
  }
  const input = parsed.data;
  const fillSeconds = Math.round((Date.now() - input.startedAt) / 1000);

  if (input.company_url || fillSeconds < MIN_FILL_SECONDS) {
    console.warn("[lead] dropped as bot", { honeypot: Boolean(input.company_url), fillSeconds });
    return json({ ok: true, ref: newRef() });
  }

  if (!env.mongoUri || (!env.turnstileSecret && env.production)) {
    console.error("[lead] not configured", { mongo: Boolean(env.mongoUri), turnstile: Boolean(env.turnstileSecret) });
    return json({ ok: false, error: UNAVAILABLE }, 503);
  }

  const ip = clientIp(request.headers);
  if (env.turnstileSecret) {
    const check = await verifyTurnstile(input.turnstileToken, ip);
    if (!check.ok) {
      console.warn("[lead] turnstile failed", check.reason);
      return json({ ok: false, error: "We couldn't confirm you're human. Please try again." }, 403);
    }
  } else {
    console.warn("[lead] TURNSTILE_SECRET_KEY not set: bot check skipped (development only)");
  }

  const ipHash = hashIp(ip);
  let col;
  try {
    col = await leadsCollection();
  } catch (err) {
    console.error("[lead] database unavailable", (err as Error).message);
    return json({ ok: false, error: UNAVAILABLE }, 503);
  }

  if (ipHash) {
    const recent = await col.countDocuments({ ipHash, createdAt: { $gte: new Date(Date.now() - 3600_000) } });
    if (recent >= MAX_PER_HOUR) return json({ ok: false, error: "Too many requests. Please message us on WhatsApp instead." }, 429);
  }

  const { company_url, turnstileToken, startedAt, consent, countryCode, phone, ...rest } = input;
  void company_url;
  void turnstileToken;
  void startedAt;
  void consent;
  const now = new Date();
  const doc: LeadDoc = {
    ...rest,
    ref: newRef(),
    createdAt: now,
    status: "new",
    phone: { countryCode, national: phone, e164: `${countryCode}${phone}` },
    consent: { given: true, text: CONSENT_TEXT, version: CONSENT_VERSION, at: now },
    ipHash,
    userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? undefined,
    fillSeconds,
    notify: {},
    notifyPending: true,
  };

  try {
    const res = await col.insertOne(doc);
    doc._id = res.insertedId;
  } catch (err) {
    console.error("[lead] save failed", (err as Error).message);
    return json({ ok: false, error: UNAVAILABLE }, 503);
  }

  after(async () => {
    const notify = await notifyLead(doc);
    const failed = failedChannels(notify);
    if (failed.length) console.error("[lead] notify failed", doc.ref, failed.map((c) => `${c}: ${notify[c]?.error}`));
    await col.updateOne({ _id: doc._id }, { $set: { notify, notifyPending: failed.length > 0 } });
  });

  return json({ ok: true, ref: doc.ref });
}
