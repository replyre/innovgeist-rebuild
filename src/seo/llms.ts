import type { Entry } from "@/content/load";
import type { Page, Person } from "@/content/schema";
import { absoluteUrl, site } from "./site";
import { CODED, publishedEntries } from "./routes";

const GROUPS: [string, Entry["collection"][]][] = [
  ["Automation by industry", ["industries", "industry-automations", "locations"]],
  ["Use cases", ["use-cases"]],
  ["Case studies", ["case-studies"]],
  ["Free automation templates", ["templates"]],
  ["Free tools", ["tools"]],
  ["Software and products", ["software", "products"]],
  ["Blog", ["blog"]],
  ["Research", ["research"]],
  ["Team", ["people"]],
];

const titleOf = (e: Entry) => (e.collection === "people" ? (e.data as Person).name : (e.data as { title: string }).title);
const summaryOf = (e: Entry) => (e.collection === "people" ? (e.data as Person).role : e.collection === "legal" ? "" : (e.data as Page).answer);

function header(): string {
  const contact = `Contact: ${site.email} · WhatsApp ${site.whatsapp} · ${site.address.locality}, India. Serves the UAE, India, the UK, Canada and the US.`;
  const core = CODED.filter((p) => p.live && p.path !== "/").map((p) => `- [${p.name}](${absoluteUrl(p.path)})`);
  return [`# ${site.name}`, "", `> ${site.shortDescription}`, "", site.description, "", contact, ...(core.length ? ["", "## Main pages", "", ...core] : [])].join("\n");
}

export function llmsTxt(): string {
  const entries = publishedEntries();
  const sections = GROUPS.map(([name, cols]) => {
    const items = entries.filter((e) => cols.includes(e.collection));
    if (!items.length) return "";
    return [`## ${name}`, "", ...items.map((e) => `- [${titleOf(e)}](${absoluteUrl(e.url)})${summaryOf(e) ? `: ${summaryOf(e)}` : ""}`)].join("\n");
  }).filter(Boolean);
  return [header(), ...sections, ""].join("\n\n");
}

export function llmsFullTxt(): string {
  const entries = publishedEntries().filter((e) => e.collection !== "legal");
  const blocks = entries.map((e) => {
    const lines = [`## ${titleOf(e)}`, "", `URL: ${absoluteUrl(e.url)}`];
    if (e.collection === "people") lines.push("", (e.data as Person).bio);
    else {
      const p = e.data as Page;
      lines.push(`Updated: ${p.updated}`, "", p.answer);
      if (p.faqs.length) lines.push("", ...p.faqs.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, ""]));
      if (p.sources.length) lines.push("Sources:", ...p.sources.map((s) => `- ${s.title} (${s.publisher}, ${s.date}): ${s.url}`));
    }
    return lines.join("\n").trim();
  });
  return [header(), ...blocks, ""].join("\n\n");
}
