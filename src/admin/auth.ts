import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { leadsCollection } from "@/leads/server/db";
import { clientIp, hashIp } from "@/leads/server/security";
import { verifyPassword } from "./password";

const COOKIE = "ig_admin";
const SESSION_HOURS = 12;
const MAX_FAILS = 5;
const WINDOW_MIN = 15;

const env = () => ({ hash: process.env.ADMIN_PASSWORD_HASH?.trim(), secret: process.env.ADMIN_SESSION_SECRET?.trim() });
export const adminConfigured = () => Boolean(env().hash && env().secret && env().secret!.length >= 32);

const sign = (payload: string) => createHmac("sha256", env().secret!).update(payload).digest("base64url");

function makeToken() {
  const payload = Buffer.from(JSON.stringify({ u: "admin", exp: Date.now() + SESSION_HOURS * 3600_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function validToken(token: string | undefined) {
  if (!token || !adminConfigured()) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp: number };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdmin() {
  return validToken((await cookies()).get(COOKIE)?.value);
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

async function attempts() {
  const col = (await leadsCollection()).db.collection<{ ipHash: string; at: Date }>("admin_attempts");
  await col.createIndex({ at: 1 }, { expireAfterSeconds: WINDOW_MIN * 60 });
  return col;
}

export type LoginResult = { error?: string };

export async function signIn(password: string): Promise<LoginResult> {
  if (!adminConfigured()) return { error: "Admin login is not configured on this server." };
  const ipHash = hashIp(clientIp(await headers())) ?? "unknown";
  const col = await attempts();
  if ((await col.countDocuments({ ipHash })) >= MAX_FAILS) return { error: `Too many attempts. Try again in ${WINDOW_MIN} minutes.` };
  if (!password || !verifyPassword(password, env().hash!)) {
    await col.insertOne({ ipHash, at: new Date() });
    return { error: "Wrong password." };
  }
  await col.deleteMany({ ipHash });
  (await cookies()).set(COOKIE, makeToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_HOURS * 3600,
  });
  return {};
}

export async function signOut() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
