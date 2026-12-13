import "server-only";
import type { Filter } from "mongodb";
import { leadsCollection, LEAD_STATUSES, type LeadDoc, type LeadStatus } from "@/leads/server/db";

export const PAGE_SIZE = 25;

export type LeadFilters = { status?: LeadStatus; industry?: string; q?: string; page: number };

export function parseFilters(sp: Record<string, string | string[] | undefined>): LeadFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k])?.trim() || undefined;
  const status = one("status");
  return {
    status: (LEAD_STATUSES as readonly string[]).includes(status ?? "") ? (status as LeadStatus) : undefined,
    industry: one("industry")?.slice(0, 40),
    q: one("q")?.slice(0, 80),
    page: Math.max(1, Math.min(1000, Number(one("page")) || 1)),
  };
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function toQuery(f: LeadFilters): Filter<LeadDoc> {
  const q: Filter<LeadDoc> = {};
  if (f.status) q.status = f.status;
  else q.status = { $ne: "spam" };
  if (f.industry) q.industry = f.industry as LeadDoc["industry"];
  if (f.q) {
    const re = new RegExp(escapeRe(f.q), "i");
    const digits = f.q.replace(/\D/g, "");
    q.$or = [{ name: re }, { business: re }, { email: re }, { ref: re }, ...(digits.length >= 4 ? [{ "phone.e164": new RegExp(digits) }] : [])];
  }
  return q;
}

export async function listLeads(f: LeadFilters) {
  const col = await leadsCollection();
  const query = toQuery(f);
  const [items, total] = await Promise.all([
    col.find(query).sort({ createdAt: -1 }).skip((f.page - 1) * PAGE_SIZE).limit(PAGE_SIZE).toArray(),
    col.countDocuments(query),
  ]);
  return { items, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function exportLeads(f: LeadFilters) {
  const col = await leadsCollection();
  return col.find(toQuery(f)).sort({ createdAt: -1 }).limit(10_000).toArray();
}

export async function getLead(ref: string) {
  if (!/^IG-[A-Z0-9]{6}$/.test(ref)) return null;
  return (await leadsCollection()).findOne({ ref });
}

type Count = { _id: string | null; n: number };

export async function leadStats() {
  const col = await leadsCollection();
  const day = 86400_000;
  const now = Date.now();
  const startOfDay = new Date(new Date().setHours(0, 0, 0, 0));
  const real = { status: { $ne: "spam" as const } };
  const [today, week, month, total, byStatus, byIndustry, bySource, latest] = await Promise.all([
    col.countDocuments({ ...real, createdAt: { $gte: startOfDay } }),
    col.countDocuments({ ...real, createdAt: { $gte: new Date(now - 7 * day) } }),
    col.countDocuments({ ...real, createdAt: { $gte: new Date(now - 30 * day) } }),
    col.countDocuments(real),
    col.aggregate<Count>([{ $group: { _id: "$status", n: { $sum: 1 } } }]).toArray(),
    col.aggregate<Count>([{ $match: real }, { $group: { _id: "$industry", n: { $sum: 1 } } }, { $sort: { n: -1 } }]).toArray(),
    col
      .aggregate<Count>([
        { $match: real },
        { $group: { _id: { $ifNull: ["$context.firstTouch.utm.source", { $ifNull: ["$context.utm.source", "direct / unknown"] }] }, n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 8 },
      ])
      .toArray(),
    col.find(real).sort({ createdAt: -1 }).limit(8).toArray(),
  ]);
  return { today, week, month, total, byStatus, byIndustry, bySource, latest };
}

export async function setStatus(ref: string, status: LeadStatus) {
  const now = new Date();
  await (await leadsCollection()).updateOne({ ref }, { $set: { status, updatedAt: now }, $push: { statusHistory: { status, at: now } } });
}

export async function addNote(ref: string, text: string) {
  const now = new Date();
  await (await leadsCollection()).updateOne({ ref }, { $set: { updatedAt: now }, $push: { notes: { text, at: now } } });
}
