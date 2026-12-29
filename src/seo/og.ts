import QRCode from "qrcode";
import { getData } from "@/content/data";
import { getCollection, getEntry, isVisible, type Entry } from "@/content/load";
import type { CollectionName } from "@/content/collections";
import { OG_VERSION, imageData, type OgCard, type OgVisual } from "@/og/render";
import { headingsOf, readingMinutes } from "@/site/headings";

type Step = { trigger: string } | { action: string };
type R = { metric: string; before: number | string; after: number | string; unit: string; measuredHow: string };

const MARKET: Record<string, string> = { ae: "UAE", in: "India", uk: "UK", ca: "Canada", us: "USA" };
const TAG: Record<string, string> = { whatsapp: "WhatsApp", n8n: "n8n", zoho: "Zoho", "google-sheets": "Google Sheets", ai: "AI" };

const wordCount = (s: string) => s.trim().split(/\s+/).length;
const stepText = (s: Step) => ("trigger" in s ? s.trigger : s.action);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const num = (v: number | string) => (typeof v === "number" ? new Intl.NumberFormat("en").format(v) : v);
const unitOf = (u: string) => (!u ? "" : u.length > 2 ? ` ${u}` : u);

export function fit(text: string, max: number) {
  if (text.length <= max) return text;
  const out: string[] = [];
  for (const w of text.split(/\s+/)) {
    if ([...out, w].join(" ").length > max) break;
    out.push(w);
  }
  return out.join(" ").replace(/[,;:.\-–—]+$/, "");
}

export function shortHeadline(title: string, keyword?: string) {
  if (wordCount(title) <= 8) return title;
  const head = title.split(/:|\s[—–-]\s/)[0].trim();
  if (wordCount(head) <= 8) return head;
  return keyword ? cap(keyword) : fit(title, 48);
}

export const ogFile = (slug: string) => `${slug.replace(/\//g, "__")}.png`;
export const ogPath = (e: Entry) => `/og/${e.collection}/${ogFile(e.slug)}?v=${OG_VERSION}`;
export const hubOgPath = (hub: string) => `/og/hub/${hub.replace(/^\//, "")}.png?v=${OG_VERSION}`;

function workflowOf(slug: string) {
  const m = (getEntry("industries", slug) ?? getEntry("use-cases", slug)) as Entry | undefined;
  return (m?.data as { workflow?: Step[] } | undefined)?.workflow;
}

export async function ogCard(e: Entry): Promise<OgCard> {
  const d = e.data as Record<string, unknown> & { title?: string; ogHeadline?: string; primaryKeyword?: string };
  const headline = d.ogHeadline ?? shortHeadline(d.title ?? "", d.primaryKeyword);

  switch (e.collection) {
    case "industries": {
      const name = d.industryName as string;
      const wf = d.workflow as Step[];
      const t = d.ogThread as { message: string; reply: string; log: string[] } | undefined;
      const log = (t?.log ?? wf.slice(1, 3).map((s) => fit(stepText(s), 32))).map((text, i) => ({ time: `09:4${2 + i}`, text }));
      const visual: OgVisual = { kind: "thread", message: t?.message ?? "Hi, can I get more details?", reply: t?.reply ?? "Hi! Happy to help. What would you like to know?", log };
      return { kicker: `Automation · ${name}`, headline: d.ogHeadline ?? `${name} automation`, visual };
    }
    case "industry-automations": {
      const ind = getEntry("industries", d.industry as string);
      const wf = d.workflow as Step[];
      const trigger = wf.find((s) => "trigger" in s);
      const action = wf.find((s) => "action" in s);
      const before = (d.ogBefore as string | undefined) ?? fit(String(d.problem).split(/(?<=\.)\s/)[0], 60);
      return { kicker: `${ind?.data.industryName.split(/[:,]/)[0] ?? "Automation"} · ${d.category as string}`, headline, visual: { kind: "process", before, trigger: fit(trigger ? stepText(trigger) : "", 40), action: fit(action ? stepText(action) : "", 40) } };
    }
    case "use-cases": {
      const wf = d.workflow as Step[];
      const trigger = wf.find((s) => "trigger" in s);
      const action = wf.find((s) => "action" in s);
      const before = (d.ogBefore as string | undefined) ?? fit(String(d.problem).split(/(?<=\.)\s/)[0], 60);
      return { kicker: "Use case", headline, sub: "Automation we build", visual: { kind: "process", before, trigger: fit(trigger ? stepText(trigger) : "", 40), action: fit(action ? stepText(action) : "", 40) } };
    }
    case "case-studies": {
      const r = (d.results as R[])[0];
      const ind = d.industry ? getEntry("industries", d.industry as string) : undefined;
      const who = d.clientPermission === "named" ? (d.client as string) : `${ind?.data.industryName ?? (d.sector as string | undefined) ?? "Client"} business`;
      const visual: OgVisual | undefined = r
        ? { kind: "metric", label: r.metric, value: `${num(r.before)}${unitOf(r.unit)} → ${num(r.after)}${unitOf(r.unit)}`, source: r.measuredHow.length <= 70 ? r.measuredHow : d.period ? `Measured ${d.period as string}` : "Client records" }
        : undefined;
      return { kicker: `Case study · ${MARKET[d.market as string]}`, headline, sub: `${who}, ${MARKET[d.market as string]}`, visual };
    }
    case "blog": {
      const nodes = (d.ogDiagram as string[] | undefined) ?? workflowOf(d.moneyPage as string)?.slice(0, 3).map((s) => fit(stepText(s), 24));
      const tags = d.tags as { tool: string[] };
      const tag = tags.tool[0] ? TAG[tags.tool[0]] : undefined;
      const fallback: OgVisual = { kind: "list", title: "This guide answers", items: headingsOf(e.body).slice(0, 3).map((h) => fit(h.text, 34)) };
      return { kicker: "Guide", headline, sub: [`${readingMinutes(e.body)} min read`, tag].filter(Boolean).join(" · "), visual: nodes?.length ? { kind: "diagram", nodes } : fallback };
    }
    case "research": {
      const stat = d.ogStat as { value: string; label: string } | undefined;
      const markets = (d.markets as string[]).map((m) => MARKET[m]).join(" + ");
      return {

        kicker: "Research",
        headline,
        sub: `n = ${num(d.sampleSize as number)} businesses · ${markets}`,
        visual: { kind: "stat", value: stat?.value ?? num(d.sampleSize as number), label: stat?.label ?? "businesses studied", chart: d.ogChart as { label: string; value: number }[] | undefined },
      };
    }
    case "software":
    case "products": {
      const shot = (d.screenshots as { src: string }[])[0];
      const src = shot ? imageData(shot.src) : undefined;
      const features = (d.features as { title: string }[]).map((f) => f.title);
      return {

        kicker: e.collection === "software" ? "Software" : "Product",
        headline: d.productName as string,
        sub: d.ogHeadline ?? fit(d.audience as string, 70),
        visual: src ? { kind: "ui", src } : { kind: "list", title: "What it does", items: features },
      };
    }
    case "templates": {
      const platform = d.platform === "n8n" ? "n8n workflow" : "Google Apps Script";
      return { kicker: `Free template · ${platform}`, headline, badge: "Free", visual: { kind: "list", title: "What you need", items: (d.needs as string[]).slice(0, 4).map((n) => fit(n, 34)) } };
    }
    case "tools": {
      let visual: OgVisual;
      if (d.component === "WhatsAppLinkGenerator") {
        const n = getData("site").whatsapp.replace(/\D/g, "");
        const link = `wa.me/${n}`;
        const qr = await QRCode.toDataURL(`https://${link}`, { margin: 0, width: 420, color: { dark: "#1B1812", light: "#FFFFFF" } });
        visual = { kind: "tool", label: "Your link", value: link, qr };
      } else if (Array.isArray(d.templates)) {
        visual = { kind: "list", title: "Templates inside", items: (d.templates as { title: string }[]).map((t) => fit(t.title, 34)) };
      } else {
        visual = { kind: "list", title: "How it works", items: (d.howTo as string[]).map((h) => fit(h, 34)) };
      }
      return { kicker: "Free tool", headline, badge: "Free", visual };
    }
    case "people": {
      const p = d as unknown as { name: string; role: string; photo: string; expertise: string[] };
      const initials = p.name
        .split(/\s+/)
        .map((w) => w[0])
        .slice(0, 2)
        .join("");
      return { kicker: "Team", headline: p.name, sub: `${p.role} · ${p.expertise.slice(0, 2).join(", ")}`, visual: { kind: "photo", src: imageData(p.photo), initials } };
    }
    case "locations":
      return { kicker: `Automation · ${String(d.place ?? "")}`, headline };
    default:
      return { kicker: "Innovgeist", headline };
  }
}

export const OG_HUBS: Record<string, { name: string; collection: CollectionName; noun: string }> = {
  automation: { name: "Automation by industry", collection: "industries", noun: "industries" },
  "use-cases": { name: "Use cases", collection: "use-cases", noun: "automations" },
  "free-tools": { name: "Free tools", collection: "tools", noun: "free tools" },
  blog: { name: "Guides", collection: "blog", noun: "guides" },
  "case-studies": { name: "Case studies", collection: "case-studies", noun: "delivered projects" },
  software: { name: "Software we build", collection: "software", noun: "products" },
  products: { name: "Products", collection: "products", noun: "apps" },
  research: { name: "Research", collection: "research", noun: "studies" },
};

export function hubCard(hub: string): OgCard | undefined {
  const h = OG_HUBS[hub];
  if (!h) return undefined;
  const items = (getCollection(h.collection) as Entry[]).filter(isVisible);
  if (!items.length) return undefined;
  const names = items.map((e) => {
    const x = e.data as { industryName?: string; productName?: string; title: string };
    return fit(x.industryName ?? x.productName ?? shortHeadline(x.title), 34);
  });
  return { kicker: "Innovgeist", headline: h.name, visual: { kind: "count", count: items.length, noun: h.noun, items: names } };
}

export const homeCard = (tagline: string): OgCard => ({
  kicker: "Done-for-you automation",
  headline: tagline,
  visual: {
    kind: "thread",
    message: "Hi, is the 2BHK in JVC still available?",
    reply: "Thanks Sara, we've got your enquiry. Omar will message you shortly.",
    log: [
      { time: "10:42", text: "Lead added to sheet" },
      { time: "10:42", text: "Agent Omar alerted" },
    ],
  },
});
