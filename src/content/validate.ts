import fs from "node:fs";
import path from "node:path";
import { createProcessor } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import type { Root, RootContent, Parent } from "mdast";
import { collections, type CollectionName } from "./collections";
import { readData, DATA_NAMES, type DataOf } from "./data";
import { contentDir, loadAll, publicDir, type Entry } from "./load";
import { words, type Page } from "./schema";

export type Issue = { level: "error" | "warning"; file: string; message: string };

export const ALLOWED_COMPONENTS: Record<string, { attrs: string[]; required?: string[] }> = {
  Answer: { attrs: [] },
  Workflow: { attrs: [] },
  Steps: { attrs: [] },
  Step: { attrs: ["title"], required: ["title"] },
  Video: { attrs: [] },
  PriceTable: { attrs: ["plan"], required: ["plan"] },
  Compare: { attrs: [] },
  Callout: { attrs: ["type"], required: ["type"] },
  Source: { attrs: ["id"], required: ["id"] },
  CTA: { attrs: ["to"], required: ["to"] },
  ToolEmbed: { attrs: ["name"], required: ["name"] },
  Stat: { attrs: ["value", "unit", "source"], required: ["value", "source"] },
  Chart: { attrs: ["id"], required: ["id"] },
  Comparison: { attrs: ["id"], required: ["id"] },
};

export const CODED_PAGES = [
  "/", "/automation", "/use-cases", "/pricing", "/audit", "/case-studies", "/free-tools",
  "/software", "/products", "/blog", "/research", "/about", "/contact",
];

const NUMBER_CLAIM = /\d[\d,.]*\s?(%|x\b|times\b|hours?\b|hrs?\b|minutes?\b|mins?\b|seconds?\b|secs?\b)|(\bAED|\bINR|\bUSD|\bGBP|\bCAD|₹|\$|£)\s?\d/i;
const DAYS: Record<string, number> = { "30d": 30, "90d": 90, "180d": 180, "365d": 365 };

const processor = createProcessor({ remarkPlugins: [remarkGfm] });

type JsxNode = RootContent & { name: string | null; attributes: { type: string; name?: string; value?: unknown }[]; children: RootContent[] };
const isJsx = (n: RootContent): n is JsxNode => n.type === "mdxJsxFlowElement" || n.type === "mdxJsxTextElement";
const hasChildren = (n: RootContent | Root): n is Parent & RootContent => "children" in n && Array.isArray((n as Parent).children);

function walk(node: Root | RootContent, fn: (n: RootContent, ancestors: (Root | RootContent)[]) => void, ancestors: (Root | RootContent)[] = []) {
  if (node.type !== "root") fn(node as RootContent, ancestors);
  if (hasChildren(node as RootContent) || node.type === "root") {
    for (const c of (node as Parent).children) walk(c, fn, [...ancestors, node]);
  }
}

function plainText(node: Root | RootContent, skip: (n: RootContent) => boolean = () => false): string {
  if (node.type !== "root" && skip(node as RootContent)) return "";
  if (node.type === "text" || node.type === "inlineCode") return (node as { value: string }).value;
  if (node.type === "code") return "";
  if (node.type === "root" || hasChildren(node as RootContent)) return (node as Parent).children.map((c) => plainText(c, skip)).join(" ");
  return "";
}

function attr(n: JsxNode, name: string): string | undefined {
  const a = n.attributes.find((x) => x.type === "mdxJsxAttribute" && x.name === name);
  return typeof a?.value === "string" ? a.value : undefined;
}

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const isPage = (e: Entry) => e.collection !== "people" && e.collection !== "legal";
const pageData = (e: Entry) => e.data as unknown as Page & Record<string, unknown>;
const status = (e: Entry) => (e.data as { status: string }).status;

export function refsOf(e: Entry): { field: string; collection: CollectionName[]; slug: string }[] {
  const d = e.data as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? (v as string[]) : v ? [v as string] : []);
  const out: { field: string; collection: CollectionName[]; slug: string }[] = [];
  const add = (field: string, cols: CollectionName[], v: unknown) => list(v).forEach((slug) => out.push({ field, collection: cols, slug }));
  switch (e.collection) {
    case "industries":
      add("useCases", ["use-cases"], d.useCases);
      add("tools", ["tools"], d.tools);
      add("locations", ["locations"], d.locations);
      add("caseStudies", ["case-studies"], d.caseStudies);
      break;
    case "use-cases":
      add("industries", ["industries"], d.industries);
      add("relatedUseCases", ["use-cases"], d.relatedUseCases);
      add("tool", ["tools"], d.tool);
      break;
    case "industry-automations":
      add("industry", ["industries"], d.industry);
      add("basedOn", ["use-cases"], d.basedOn);
      break;
    case "locations":
      add("industries", ["industries"], d.industries);
      add("useCases", ["use-cases"], d.useCases);
      break;
    case "case-studies":
      add("industry", ["industries"], d.industry);
      add("useCases", ["use-cases"], d.useCases);
      break;
    case "tools":
      add("leadsTo", ["use-cases"], d.leadsTo);
      break;
    case "templates":
      add("leadsTo", ["use-cases"], d.leadsTo);
      add("related", ["templates"], d.related);
      break;
    case "blog": {
      add("moneyPage", ["industries", "use-cases"], d.moneyPage);
      add("tool", ["tools"], d.tool);
      const tags = (d.tags ?? {}) as { industry?: string[]; useCase?: string[] };
      add("tags.industry", ["industries"], tags.industry);
      add("tags.useCase", ["use-cases"], tags.useCase);
      break;
    }
  }
  if (isPage(e)) {
    add("author", ["people"], d.author);
    add("reviewedBy", ["people"], d.reviewedBy);
  }
  return out;
}

export function validate(opts: { write?: boolean } = {}): { issues: Issue[]; entries: Entry[] } {
  const PUBLISHED_FILE = path.join(contentDir(), ".published.json");
  const issues: Issue[] = [];
  const err = (file: string, message: string) => issues.push({ level: "error", file, message });
  const warn = (file: string, message: string) => issues.push({ level: "warning", file, message });

  const HUB_NEEDS: Record<string, CollectionName> = { "/automation": "industries", "/use-cases": "use-cases", "/case-studies": "case-studies", "/free-tools": "tools", "/software": "software", "/products": "products", "/blog": "blog", "/research": "research" };
  const hiddenCoded = (p: string): string | null => {
    if (p === "/pricing") return data.pricing?.plans.some((pl) => !pl.free && Object.values(pl.setup).some((v) => typeof v === "number")) ? null : "no prices set in data/pricing.json";
    const c = HUB_NEEDS[p];
    if (c && !entries.some((x) => x.collection === c && status(x) === "published")) return `no published ${c} yet`;
    return null;
  };
  const data: Partial<{ [K in (typeof DATA_NAMES)[number]]: DataOf<K> }> = {};
  for (const n of DATA_NAMES) {
    const r = readData(n);
    r.errors.forEach((m) => err(`data/`, m));
    if (r.data) (data as Record<string, unknown>)[n] = r.data;
  }

  const { entries, issues: loadIssues } = loadAll();
  loadIssues.forEach((i) => err(i.file, `${i.path}: ${i.message}`));

  const byKey = new Map<string, Entry>();
  entries.forEach((e) => byKey.set(`${e.collection}/${e.slug}`, e));
  const urlMap = new Map<string, Entry>();
  for (const e of entries) {
    const clash = urlMap.get(e.url);
    if (clash) err(e.file, `URL ${e.url} is also used by ${clash.file}`);
    urlMap.set(e.url, e);
    if (CODED_PAGES.includes(e.url)) err(e.file, `URL ${e.url} is reserved for a coded page`);
  }
  const published = entries.filter((e) => status(e) === "published");
  const t = today();
  const banned = (data.banned ?? []).map((b) => b.toLowerCase());
  const planIds = new Set((data.pricing?.plans ?? []).map((p) => p.id));
  const redirectFrom = new Set((data.redirects ?? []).map((r) => r.from));

  const keywordOwner = new Map<string, Entry>();
  const inbound = new Map<string, Set<string>>();
  const addInbound = (target: string, from: string) => {
    if (!inbound.has(target)) inbound.set(target, new Set());
    inbound.get(target)!.add(from);
  };

  for (const e of entries) {
    const d = e.data as Record<string, unknown>;
    const pub = status(e) === "published";

    if (typeof d.published === "string" && typeof d.updated === "string") {
      if (d.updated < d.published) err(e.file, "updated is earlier than published");
    }
    if (typeof d.updated === "string" && d.updated > addDays(t, 1)) err(e.file, `updated (${d.updated}) is in the future`);

    if (isPage(e)) {
      const p = pageData(e);
      const kw = p.primaryKeyword.toLowerCase().trim();
      const owner = keywordOwner.get(kw);
      if (owner) err(e.file, `primaryKeyword "${p.primaryKeyword}" is already used by ${owner.file} (one page per keyword)`);
      else keywordOwner.set(kw, e);
      if (p.secondaryKeywords.length < 2) warn(e.file, "fewer than 2 secondaryKeywords");
      p.faqs.forEach((f, i) => {
        const n = words(f.a);
        if (n < 30 || n > 80) warn(e.file, `faqs.${i} answer is ${n} words (aim for 30–80)`);
      });
      if (!p.ogHeadline && p.title.trim().split(/\s+/).length > 8 && !["industries", "software", "products"].includes(e.collection)) warn(e.file, "title is over 8 words: add ogHeadline for the share image");
      if (e.collection === "research") {
        const ds = (p as unknown as { dataset: string }).dataset;
        if (!fs.existsSync(path.join(publicDir(), ds))) err(e.file, `dataset file not found: public${ds}`);
      }
      if (e.collection === "industries" && !(p as { ogThread?: unknown }).ogThread) warn(e.file, "no ogThread: the share image uses a generic WhatsApp exchange");
      if (e.collection === "use-cases" && !(p as { ogBefore?: unknown }).ogBefore) warn(e.file, "no ogBefore: the share image uses the first sentence of problem");
      if ((e.collection === "industries" || e.collection === "use-cases") && !p.video) warn(e.file, "no video (recommended on industry and use-case pages)");
      for (const f of [p.video?.src, p.video?.poster, p.video?.srcMobile, p.video?.posterMobile]) if (f && !fs.existsSync(path.join(publicDir(), f))) err(e.file, `video file not found: public${f}`);
      if (pub && addDays(p.updated, DAYS[p.reviewEvery]) < t) warn(e.file, `review overdue (updated ${p.updated}, reviewEvery ${p.reviewEvery})`);
      if (typeof d.offer === "string" && !planIds.has(d.offer)) err(e.file, `offer "${d.offer}" is not a plan id in data/pricing.json`);

      const fmText = [p.title, p.description, p.answer, ...p.faqs.flatMap((f) => [f.q, f.a])].join(" \n ");
      if (NUMBER_CLAIM.test(fmText) && p.sources.length === 0) warn(e.file, "title/answer/FAQs contain a number but the page has no sources");
      for (const b of banned) if (fmText.toLowerCase().includes(b)) err(e.file, `banned phrase "${b}" in frontmatter`);
    }

    for (const r of refsOf(e)) {
      const target = r.collection.map((c) => byKey.get(`${c}/${r.slug}`)).find(Boolean);
      if (!target) {
        (pub ? err : warn)(e.file, `${r.field}: "${r.slug}" does not exist in ${r.collection.join(" or ")}${pub ? "" : " yet (fine for a draft; must exist before publishing)"}`);
        continue;
      }
      if (pub && status(target) !== "published") err(e.file, `${r.field}: "${r.slug}" is not published yet, so this published page would link to a missing page`);
      if (pub && r.field !== "author" && r.field !== "reviewedBy") addInbound(target.url, e.url);
    }

    if (e.collection === "industry-automations") {
      const folder = e.slug.split("/")[0];
      if (d.industry !== folder) err(e.file, `industry: "${String(d.industry)}" must match the folder name "${folder}"`);
      const ind = byKey.get(`industries/${folder}`);
      if (pub && ind && status(ind) === "published") addInbound(e.url, ind.url);
      const base = typeof d.basedOn === "string" ? byKey.get(`use-cases/${d.basedOn}`) : undefined;
      if (pub && base && status(base) === "published") addInbound(e.url, base.url);
    }
    if (e.collection === "blog") {
      const n = ((d.sources as unknown[]) ?? []).length;
      const hero = d.hero as { type: string; src?: string; sources?: number[] } | undefined;
      const blocks = [...((d.charts as { id: string; sources: number[] }[]) ?? []).map((c) => ({ kind: "chart", ...c })), ...((d.comparisons as { id: string; sources: number[] }[]) ?? []).map((c) => ({ kind: "comparison", ...c }))];
      for (const b of [...blocks, ...(hero?.type === "bars" ? [{ kind: "hero", id: "bars", sources: hero.sources ?? [] }] : [])])
        for (const i of b.sources) if (i > n) err(e.file, `${b.kind} "${b.id}" points to source ${i}, but the page has ${n} source(s)`);
      const ids = blocks.map((b) => b.id);
      for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) err(e.file, `id "${id}" is used by more than one chart or comparison`);
      if ((hero?.type === "html" || hero?.type === "image") && hero.src && !fs.existsSync(path.join(publicDir(), hero.src))) err(e.file, `hero file not found: public${hero.src}`);
      if (hero?.type === "flow" && !d.moneyPage) err(e.file, "hero type flow needs a moneyPage");
    }
    if (e.collection === "industries") {
      const n = ((d.sources as unknown[]) ?? []).length;
      for (const f of (d.keyFacts as { source: number; value: string }[]) ?? []) if (f.source > n) err(e.file, `keyFacts "${f.value}" points to source ${f.source}, but the page has ${n} source(s)`);
      for (const t of (d.dayTimeline as { automation?: string; time: string }[]) ?? [])
        if (t.automation && !byKey.get(`industry-automations/${e.slug}/${t.automation}`)) err(e.file, `dayTimeline ${t.time}: no automation page "${e.slug}/${t.automation}"`);
    }
    if (e.collection === "industries" && ["templates"].includes(e.slug)) err(e.file, `"${e.slug}" is a reserved path under /automation`);
    if (e.collection === "use-cases") {
      for (const ind of (d.industries as string[]) ?? []) {
        const target = byKey.get(`industries/${ind}`);
        if (target && !((target.data as { useCases: string[] }).useCases ?? []).includes(e.slug))
          err(e.file, `industries: "${ind}" does not list this use case back in its useCases (two-way link)`);
      }
    }
    if (e.collection === "industries") {
      for (const uc of (d.useCases as string[]) ?? []) {
        const target = byKey.get(`use-cases/${uc}`);
        if (target && !((target.data as { industries: string[] }).industries ?? []).includes(e.slug))
          err(e.file, `useCases: "${uc}" does not list this industry back in its industries (two-way link)`);
      }
    }

    let tree: Root;
    try {
      tree = processor.parse(e.body) as Root;
    } catch (x) {
      err(e.file, `MDX syntax: ${(x as Error).message.split("\n")[0]}`);
      continue;
    }
    const sourceCount = isPage(e) ? pageData(e).sources.length : 0;
    let bodyWords = 0;

    walk(tree, (n, anc) => {
      if (n.type === "mdxjsEsm") err(e.file, "import/export statements are not allowed in content");
      if (n.type === "mdxFlowExpression" || n.type === "mdxTextExpression") err(e.file, "{expressions} are not allowed in content; use a component");
      if (n.type === "html") err(e.file, "raw HTML is not allowed in content; use a component");
      if (n.type === "image") {
        if (!n.alt?.trim()) err(e.file, `image ${n.url} has no alt text`);
        if (!n.url.startsWith("/content/")) err(e.file, `image ${n.url} must live under /content/`);
      }
      if (n.type === "link") {
        const u = n.url.replace(/^https:\/\/innovgeist\.com/, "") || "/";
        if (u.startsWith("/")) {
          const clean = u.split(/[?#]/)[0].replace(/\/$/, "") || "/";
          const target = urlMap.get(clean);
          const tagOk = /^\/blog\/tag\/(whatsapp|n8n|zoho|google-sheets|ai)$/.test(clean);
          if (!target && !CODED_PAGES.includes(clean) && !tagOk) err(e.file, `broken internal link ${n.url}`);
          else if (!target && pub && hiddenCoded(clean)) err(e.file, `link ${n.url} points to a page that is hidden right now (${hiddenCoded(clean)})`);
          else if (target && pub && status(target) !== "published") err(e.file, `link ${n.url} points to an unpublished page`);
          if (target && pub && target !== e) addInbound(target.url, e.url);
        }
      }
      if (isJsx(n)) {
        const name = n.name ?? "";
        const spec = ALLOWED_COMPONENTS[name];
        if (!spec) {
          err(e.file, `<${name || "fragment"}> is not an allowed component (allowed: ${Object.keys(ALLOWED_COMPONENTS).join(", ")})`);
          return;
        }
        for (const a of n.attributes) {
          if (a.type !== "mdxJsxAttribute" || !a.name) err(e.file, `<${name}>: spread attributes are not allowed`);
          else if (!spec.attrs.includes(a.name)) err(e.file, `<${name}>: unknown attribute "${a.name}"`);
          else if (typeof a.value !== "string") err(e.file, `<${name} ${a.name}>: use a plain string value, e.g. ${a.name}="…"`);
        }
        for (const r of spec.required ?? []) if (!attr(n, r)) err(e.file, `<${name}> needs ${r}="…"`);
        const ref = name === "Source" ? attr(n, "id") : name === "Stat" ? attr(n, "source") : undefined;
        if (ref !== undefined) {
          const i = Number(ref);
          if (!Number.isInteger(i) || i < 1 || i > sourceCount) err(e.file, `<${name}> points to source ${ref}, but the page has ${sourceCount} source(s)`);
        }
        if (name === "PriceTable") {
          const plan = attr(n, "plan");
          if (plan && !planIds.has(plan)) err(e.file, `<PriceTable plan="${plan}">: no such plan in data/pricing.json`);
        }
        if (name === "Chart" || name === "Comparison") {
          const key = name === "Chart" ? "charts" : "comparisons";
          const id = attr(n, "id");
          const list = ((e.data as Record<string, unknown>)[key] as { id: string }[] | undefined) ?? [];
          if (id && !list.some((x) => x.id === id)) err(e.file, `<${name} id="${id}">: no ${key} entry with that id in the frontmatter`);
        }
        if (name === "Callout" && !["note", "warning"].includes(attr(n, "type") ?? "")) err(e.file, `<Callout type> must be "note" or "warning"`);
        if (name === "CTA" && !["audit", "pricing", "tool"].includes(attr(n, "to") ?? "")) err(e.file, `<CTA to> must be "audit", "pricing" or "tool"`);
        if (name === "Video" && isPage(e) && !pageData(e).video) err(e.file, "<Video/> used but the frontmatter has no video");
      }
      if (n.type === "paragraph" || n.type === "tableCell" || n.type === "heading") {
        const inStat = anc.some((a) => a.type !== "root" && isJsx(a as RootContent) && (a as JsxNode).name === "Stat");
        if (inStat) return;
        const txt = plainText(n, (c) => isJsx(c) && (c as JsxNode).name === "Stat");
        bodyWords += words(txt);
        let hasSource = false;
        const table = n.type === "tableCell" ? anc.find((a) => a.type === "table") : undefined;
        walk((table ?? n) as RootContent, (c) => {
          if (isJsx(c) && c.name === "Source") hasSource = true;
        });
        if (e.collection !== "templates" && NUMBER_CLAIM.test(txt) && !hasSource) err(e.file, `unsourced number in "${txt.trim().slice(0, 80)}" (wrap it in <Stat> or add <Source id="…"/>)`);
        const low = txt.toLowerCase();
        for (const b of banned) if (low.includes(b)) err(e.file, `banned phrase "${b}" in "${txt.trim().slice(0, 60)}"`);
        for (const g of data.glossary ?? [])
          for (const a of g.avoid) if (new RegExp(`\\b${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(txt)) warn(e.file, `use "${g.term}" instead of "${a}"`);
      }
    });

    const range = (collections[e.collection] as { words?: [number, number] }).words;
    if (range && pub && (bodyWords < range[0] || bodyWords > range[1])) warn(e.file, `body is ${bodyWords} words (aim for ${range[0]}–${range[1]})`);
  }

  for (const e of published) {
    if (e.collection !== "blog") continue;
    const d = e.data as { moneyPage: string; tags: { tool: string[] } };
    const money = byKey.get(`industries/${d.moneyPage}`) ?? byKey.get(`use-cases/${d.moneyPage}`);
    if (money) addInbound(e.url, money.url);
    d.tags.tool.forEach((tag) => addInbound(e.url, `/blog/tag/${tag}`));
  }
  const IN_FOOTER: CollectionName[] = ["software", "products", "locations"];

  for (const e of published) {
    if (!isPage(e)) continue;
    if (IN_FOOTER.includes(e.collection)) addInbound(e.url, "(footer)");
    const hub = (collections[e.collection] as { hub?: string }).hub ? 1 : 0;
    const total = hub + (inbound.get(e.url)?.size ?? 0);
    if (total < 2) err(e.file, `orphan: only ${total} internal link(s) point here (needs 2; the section hub counts as 1)`);
  }

  const liveUrls = published.map((e) => e.url).sort();
  let recorded: string[] = [];
  if (fs.existsSync(PUBLISHED_FILE)) recorded = JSON.parse(fs.readFileSync(PUBLISHED_FILE, "utf8"));
  for (const u of recorded) {
    if (!liveUrls.includes(u) && !redirectFrom.has(u))
      err(path.relative(process.cwd(), PUBLISHED_FILE).replace(/\\/g, "/"), `${u} was published but is gone; add a redirect for it to data/redirects.json`);
  }
  const unrecorded = liveUrls.filter((u) => !recorded.includes(u));
  if (unrecorded.length) warn(path.relative(process.cwd(), PUBLISHED_FILE).replace(/\\/g, "/"), `${unrecorded.length} published URL(s) not recorded yet; run npm run content:check -- --write and commit`);
  for (const r of data.redirects ?? []) {
    if (urlMap.has(r.from) && status(urlMap.get(r.from)!) === "published") err("data/redirects.json", `redirect from ${r.from} would hide a live page`);
    if (redirectFrom.has(r.to)) warn("data/redirects.json", `redirect chain: ${r.from} → ${r.to} → …`);
  }
  if (opts.write && !issues.some((i) => i.level === "error")) {
    const merged = Array.from(new Set([...liveUrls])).sort();
    fs.writeFileSync(PUBLISHED_FILE, JSON.stringify(merged, null, 2) + "\n");
  }

  return { issues, entries };
}
