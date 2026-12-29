import { createHmac } from "node:crypto";
import { getData } from "../../content/data";
import { INDUSTRIES, SOURCES } from "../schema";
import type { Channel, LeadDoc, NotifyResult } from "./db";
import { leadEnv } from "./env";

const site = () => getData("site");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const label = (list: readonly { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;
const firstName = (name: string) => name.split(/\s+/)[0];

export function replyLink(lead: LeadDoc) {
  const text = `Hi ${firstName(lead.name)}, this is Rahul from Innovgeist about your free audit request (${lead.ref}).`;
  return `https://wa.me/${lead.phone.e164.slice(1)}?text=${encodeURIComponent(text)}`;
}

function utmLine(u?: Record<string, string | undefined>) {
  if (!u) return "";
  return Object.entries(u)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${v}`)
    .join(" · ");
}

function alertEmail(lead: LeadDoc) {
  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Business", lead.business ?? ""],
    ["WhatsApp", lead.phone.e164],
    ["Email", lead.email ?? ""],
    ["Industry", label(INDUSTRIES, lead.industry)],
    ["Enquiries come from", lead.sources.map((s) => label(SOURCES, s)).join(", ")],
    ["Website / Instagram", lead.website ?? ""],
    ["Automation", lead.automation ?? ""],
    ["Size", lead.size ?? ""],
    ["Message", lead.message ?? ""],
    ["Form", lead.form],
    ["Page", lead.context.page],
    ["Referrer", lead.context.referrer ?? ""],
    ["UTM", utmLine(lead.context.utm)],
    ["First touch", lead.context.firstTouch ? `${lead.context.firstTouch.page} ${utmLine(lead.context.firstTouch.utm)} ${lead.context.firstTouch.referrer ?? ""}`.trim() : ""],
    ["Reference", lead.ref],
  ];
  const filled = rows.filter(([, v]) => v);
  const subject = `New ${lead.form} request: ${lead.name}${lead.business ? `, ${lead.business}` : ""} (${label(INDUSTRIES, lead.industry)})`;
  const link = replyLink(lead);
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;color:#1B1812">
<p><a href="${esc(link)}" style="display:inline-block;background:#0E7699;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Reply on WhatsApp</a></p>
<table cellpadding="6" style="border-collapse:collapse">${filled.map(([k, v]) => `<tr><td style="color:#6C6963;vertical-align:top">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>
</div>`;
  const text = `Reply on WhatsApp: ${link}\n\n${filled.map(([k, v]) => `${k}: ${v}`).join("\n")}`;
  return { subject, html, text };
}

function confirmEmail(lead: LeadDoc) {
  const subject = `We got your request (${lead.ref})`;
  const wa = `https://wa.me/${site().whatsapp.slice(1)}?text=${encodeURIComponent(`Hi, I requested a free audit (${lead.ref}).`)}`;
  const text = `Hi ${firstName(lead.name)},\n\nThanks for requesting a free audit from Innovgeist. We'll message you on WhatsApp at ${lead.phone.e164} within one working day.\n\nIf you'd like to start now, message us on WhatsApp: ${wa}\n\nYour reference: ${lead.ref}\n\nInnovgeist\n${site().url}`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.55;color:#1B1812">
<p>Hi ${esc(firstName(lead.name))},</p>
<p>Thanks for requesting a free audit from Innovgeist. We'll message you on WhatsApp at <strong>${esc(lead.phone.e164)}</strong> within one working day.</p>
<p>If you'd like to start now, <a href="${esc(wa)}" style="color:#0F617D">message us on WhatsApp</a>.</p>
<p style="color:#6C6963">Your reference: ${esc(lead.ref)}</p>
<p>Innovgeist<br><a href="${site().url}" style="color:#0F617D">${site().url.replace("https://", "")}</a></p>
</div>`;
  return { subject, html, text };
}

async function sendEmail(to: string, msg: { subject: string; html: string; text: string }, replyTo?: string) {
  const { resendKey, fromEmail } = leadEnv();
  if (!resendKey || !fromEmail) return { skipped: true, error: "RESEND_API_KEY or LEAD_FROM_EMAIL not set" };
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: fromEmail, to: [to], subject: msg.subject, html: msg.html, text: msg.text, ...(replyTo ? { reply_to: replyTo } : {}) }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return {};
}

async function sendWebhook(lead: LeadDoc) {
  const { webhookUrl, webhookSecret } = leadEnv();
  if (!webhookUrl) return { skipped: true, error: "N8N_LEAD_WEBHOOK_URL not set" };
  const { _id, ipHash, userAgent, notify, notifyPending, ...rest } = lead;
  void ipHash;
  void userAgent;
  void notify;
  void notifyPending;
  const body = JSON.stringify({ event: "lead.created", id: _id?.toString(), ...rest, replyLink: replyLink(lead) });
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (webhookSecret) headers["X-Innovgeist-Signature"] = createHmac("sha256", webhookSecret).update(body).digest("hex");
  const res = await fetch(webhookUrl, { method: "POST", headers, body, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`webhook ${res.status}`);
  return {};
}

const CHANNELS: Record<Channel, (lead: LeadDoc) => Promise<{ skipped?: boolean; error?: string }>> = {
  alertEmail: (lead) => sendEmail(leadEnv().alertEmail, alertEmail(lead), lead.email),
  confirmEmail: (lead) => (lead.email ? sendEmail(lead.email, confirmEmail(lead), site().email) : Promise.resolve({ skipped: true, error: "no email given" })),
  webhook: sendWebhook,
};

export async function notifyLead(lead: LeadDoc, only?: Channel[]) {
  const channels = (only ?? (Object.keys(CHANNELS) as Channel[]));
  const results = await Promise.all(
    channels.map(async (ch): Promise<[Channel, NotifyResult]> => {
      try {
        const r = await CHANNELS[ch](lead);
        return [ch, { ok: !r.skipped, at: new Date(), ...(r.skipped ? { skipped: true, error: r.error } : {}) }];
      } catch (err) {
        return [ch, { ok: false, at: new Date(), error: (err as Error).message.slice(0, 300) }];
      }
    }),
  );
  return Object.fromEntries(results) as Partial<Record<Channel, NotifyResult>>;
}

export const failedChannels = (n: Partial<Record<Channel, NotifyResult>>) =>
  (Object.entries(n) as [Channel, NotifyResult][]).filter(([, r]) => !r.ok && !r.skipped).map(([c]) => c);
