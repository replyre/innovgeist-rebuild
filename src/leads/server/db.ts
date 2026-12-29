import { MongoClient, type Collection, type ObjectId } from "mongodb";
import type { Lead } from "../schema";
import { leadEnv } from "./env";

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "lost", "spam"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type NotifyResult = { ok: boolean; at: Date; error?: string; skipped?: boolean };
export type Channel = "alertEmail" | "confirmEmail" | "webhook";

export type LeadDoc = Omit<Lead, "consent" | "company_url" | "turnstileToken" | "startedAt" | "countryCode" | "phone"> & {
  _id?: ObjectId;
  ref: string;
  createdAt: Date;
  status: LeadStatus;
  statusHistory?: { status: LeadStatus; at: Date }[];
  notes?: { text: string; at: Date }[];
  updatedAt?: Date;
  phone: { countryCode: string; national: string; e164: string };
  consent: { given: true; text: string; version: string; at: Date };
  ipHash?: string;
  userAgent?: string;
  fillSeconds: number;
  notify: Partial<Record<Channel, NotifyResult>>;
  notifyPending: boolean;
};

export type DeliveryResult = { ok: boolean; at: Date; error?: string };

export type TemplateRequestDoc = {
  _id?: ObjectId;
  template: string;
  templateTitle: string;
  platform: string;
  email: string;
  name?: string;
  phone?: { countryCode: string; national: string; e164: string };
  page: string;
  createdAt: Date;
  ipHash?: string;
  userAgent?: string;
  delivery?: DeliveryResult;
};

const g = globalThis as unknown as { __igMongo?: Promise<MongoClient>; __igIndexes?: Promise<unknown>; __igTplIndexes?: Promise<unknown> };

export async function leadsCollection(): Promise<Collection<LeadDoc>> {
  const env = leadEnv();
  if (!env.mongoUri) throw new Error("MONGODB_URI is not set");
  g.__igMongo ??= new MongoClient(env.mongoUri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 }).connect();
  const client = await g.__igMongo.catch((err) => {
    g.__igMongo = undefined;
    throw err;
  });
  const col = client.db(env.mongoDb).collection<LeadDoc>("leads");
  g.__igIndexes ??= Promise.all([
    col.createIndex({ ref: 1 }, { unique: true }),
    col.createIndex({ createdAt: -1 }),
    col.createIndex({ ipHash: 1, createdAt: -1 }),
    col.createIndex({ notifyPending: 1, createdAt: 1 }),
  ]).catch(() => (g.__igIndexes = undefined));
  await g.__igIndexes;
  return col;
}

export async function templateRequestsCollection(): Promise<Collection<TemplateRequestDoc>> {
  const env = leadEnv();
  if (!env.mongoUri) throw new Error("MONGODB_URI is not set");
  g.__igMongo ??= new MongoClient(env.mongoUri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 }).connect();
  const client = await g.__igMongo.catch((err) => {
    g.__igMongo = undefined;
    throw err;
  });
  const col = client.db(env.mongoDb).collection<TemplateRequestDoc>("template_requests");
  g.__igTplIndexes ??= Promise.all([col.createIndex({ createdAt: -1 }), col.createIndex({ email: 1 }), col.createIndex({ ipHash: 1, createdAt: -1 })]).catch(
    () => (g.__igTplIndexes = undefined),
  );
  await g.__igTplIndexes;
  return col;
}

export async function closeLeads() {
  if (g.__igMongo) await (await g.__igMongo).close();
  g.__igMongo = undefined;
  g.__igIndexes = undefined;
}
