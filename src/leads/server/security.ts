import { createHash, randomBytes } from "node:crypto";
import { leadEnv } from "./env";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const newRef = () =>
  "IG-" +
  Array.from(randomBytes(6))
    .map((b) => ALPHABET[b % ALPHABET.length])
    .join("");

export function clientIp(headers: Headers) {
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || headers.get("x-real-ip") || undefined;
}

export function hashIp(ip: string | undefined) {
  if (!ip) return undefined;
  const salt = leadEnv().ipSalt ?? "dev-only-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export async function verifyTurnstile(token: string, ip: string | undefined) {
  const { turnstileSecret } = leadEnv();
  if (!turnstileSecret) return { ok: false, reason: "TURNSTILE_SECRET_KEY is not set" };
  if (!token) return { ok: false, reason: "missing token" };
  const body = new URLSearchParams({ secret: turnstileSecret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success: boolean; action?: string; "error-codes"?: string[] };
    if (!data.success) return { ok: false, reason: (data["error-codes"] ?? []).join(",") || "failed" };
    if (data.action && data.action !== "lead") return { ok: false, reason: `unexpected action ${data.action}` };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: `siteverify unreachable: ${(err as Error).message}` };
  }
}
