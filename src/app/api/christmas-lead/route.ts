import { createHash } from "node:crypto";
import { after, NextResponse, type NextRequest } from "next/server";
import { getDb, mongoConfigured } from "@/lib/mongo";

export const runtime = "nodejs";
export const maxDuration = 120;

const NOTIFY_URL = `https://formsubmit.co/ajax/${process.env.CHRISTMAS_LEAD_EMAIL?.trim() || "replyrgupta@gmail.com"}`;
const COLLECTION = "christmas_leads";
const GIFTS = ["audit", "automation"] as const;
const MIN_FILL_MS = 3000;
const MAX_PER_HOUR = 5;

type Gift = (typeof GIFTS)[number];

interface Lead {
  name: string;
  business: string;
  phone: string;
  email: string;
  gift: Gift;
  automation: string;
  message: string;
  source: Record<string, string>;
}

const memoryHits = new Map<string, number[]>();

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function parse(body: Record<string, unknown>): Lead | string {
  const name = str(body.name, 80);
  const business = str(body.business, 120);
  const phone = str(body.phone, 20);
  const email = str(body.email, 120).toLowerCase();
  const gift = str(body.gift, 20) as Gift;
  const automation = str(body.automation, 80);
  const message = str(body.message, 1500);

  if (name.length < 2) return "Please add your name.";
  if (business.length < 2) return "Please add your business name.";
  if (phone.replace(/\D/g, "").length < 8) return "Please add a phone or WhatsApp number we can reach.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "Please add a valid email.";
  if (!GIFTS.includes(gift)) return "Please pick a gift.";

  const rawSource = (body.source && typeof body.source === "object" ? body.source : {}) as Record<string, unknown>;
  const source: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "ref", "referrer", "landing"]) {
    const v = str(rawSource[key], 300);
    if (v) source[key] = v;
  }

  return { name, business, phone, email, gift, automation, message, source };
}

function hashIp(req: NextRequest): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${process.env.IP_HASH_SALT ?? "innovgeist"}:${ip}`).digest("hex").slice(0, 32);
}

function overMemoryLimit(ipHash: string): boolean {
  const now = Date.now();
  const hits = (memoryHits.get(ipHash) ?? []).filter((t) => now - t < 3_600_000);
  hits.push(now);
  memoryHits.set(ipHash, hits);
  return hits.length > MAX_PER_HOUR;
}

async function notify(lead: Lead): Promise<{ ok: boolean; detail: string }> {
  const giftLabel = lead.gift === "audit" ? "Free automation audit" : "One free automation";
  try {
    const res = await fetch(NOTIFY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: "https://innovgeist.com",
        Referer: "https://innovgeist.com/christmas-gift",
      },
      body: JSON.stringify({
        Name: lead.name,
        Business: lead.business,
        Phone: lead.phone,
        Email: lead.email,
        Gift: giftLabel,
        Automation: lead.automation || "Not picked",
        Message: lead.message || "-",
        Source: Object.entries(lead.source).map(([k, v]) => `${k}=${v}`).join(" | ") || "direct",
        WhatsApp: `https://wa.me/${lead.phone.replace(/\D/g, "").replace(/^0+/, "").replace(/^(\d{10})$/, "91$1")}`,
        _subject: `Christmas gift claimed: ${lead.business} (${giftLabel})`,
        _replyto: lead.email,
        _captcha: "false",
        _template: "table",
      }),
      signal: AbortSignal.timeout(90000),
    });
    const text = (await res.text().catch(() => "")).slice(0, 300);
    let ok = res.ok;
    try {
      const parsed = JSON.parse(text) as { success?: string | boolean };
      if (parsed.success === false || parsed.success === "false") ok = false;
    } catch {}
    return { ok, detail: `${res.status} ${text}` };
  } catch (err) {
    return { ok: false, detail: err instanceof Error ? err.message : String(err) };
  }
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 400 });
  }

  const startedAt = Number(body.startedAt);
  if (str(body.website, 200) || !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return NextResponse.json({ ok: true });
  }

  const lead = parse(body);
  if (typeof lead === "string") {
    return NextResponse.json({ ok: false, error: lead }, { status: 422 });
  }

  const ipHash = hashIp(req);
  if (overMemoryLimit(ipHash)) {
    return NextResponse.json({ ok: false, error: "Too many tries. Please message us on WhatsApp instead." }, { status: 429 });
  }

  if (mongoConfigured()) {
    try {
      const db = await getDb();
      const col = db.collection(COLLECTION);
      const recent = await col.countDocuments({ ipHash, createdAt: { $gt: new Date(Date.now() - 3_600_000) } });
      if (recent >= MAX_PER_HOUR) {
        return NextResponse.json({ ok: false, error: "Too many tries. Please message us on WhatsApp instead." }, { status: 429 });
      }
      const { insertedId } = await col.insertOne({
        ...lead,
        ipHash,
        userAgent: str(req.headers.get("user-agent"), 300),
        status: "new",
        notified: false,
        createdAt: new Date(),
      });
      after(async () => {
        const result = await notify(lead);
        if (!result.ok) console.error("[christmas-lead] email failed:", result.detail);
        await col
          .updateOne({ _id: insertedId }, { $set: { notified: result.ok, notifyDetail: result.detail, notifiedAt: new Date() } })
          .catch(() => {});
      });
      return NextResponse.json({ ok: true });
    } catch (err) {
      console.error("[christmas-lead] mongo failed, falling back to email", err instanceof Error ? err.message : err);
    }
  }

  const { ok: sent } = await notify(lead);
  if (!sent) {
    return NextResponse.json({ ok: false, fallback: true }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
