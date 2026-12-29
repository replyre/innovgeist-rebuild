import fs from "node:fs";
import path from "node:path";

const app = path.join(process.cwd(), ".next", "server", "app");
const pagesDir = path.join(app, "en");

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

const is404 = (html: string) => {
  const meta = html.replace(/\.html$/, ".meta");
  return fs.existsSync(meta) && JSON.parse(fs.readFileSync(meta, "utf8")).status === 404;
};
const htmlFiles = walk(pagesDir).filter((f) => f.endsWith(".html") && !/(_not-found|404|500)\.html$/.test(f) && !is404(f));
const toRoute = (f: string) => {
  const r = "/" + path.relative(pagesDir, f).replace(/\\/g, "/").replace(/\.html$/, "");
  return r === "/index" ? "/" : r;
};
const pages = new Map(htmlFiles.map((f) => [toRoute(f), f]));
pages.set("/", path.join(app, "en.html"));

const files = new Set(walk(app).map((f) => "/" + path.relative(app, f).replace(/\\/g, "/").replace(/\.body$/, "")));
const pub = (dir: string) => walk(dir).map((f) => "/" + path.relative(dir, f).replace(/\\/g, "/"));
const fixturePublic = process.env.CONTENT_ROOT ? path.resolve(process.cwd(), process.env.CONTENT_ROOT, "_public") : null;
const publicFiles = new Set([...pub(path.join(process.cwd(), "public")), ...(fixturePublic ? pub(fixturePublic) : [])]);
const DYNAMIC = [/^\/api\//, /^\/admin/];

const exists = (href: string) => {
  const p = href.replace(/[?#].*$/, "").replace(/\/$/, "") || "/";
  return pages.has(p) || files.has(p) || publicFiles.has(p) || DYNAMIC.some((r) => r.test(p)) || p.startsWith("/_next/");
};

const broken: { from: string; href: string }[] = [];
const inbound = new Map<string, number>();
for (const [route, file] of pages) {
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, "utf8");
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    const href = m[1].replace(/&amp;/g, "&");
    if (!exists(href)) broken.push({ from: route, href });
    const target = href.replace(/[?#].*$/, "");
    if (target !== route && pages.has(target)) inbound.set(target, (inbound.get(target) ?? 0) + 1);
  }
}

const orphans = [...pages.keys()].filter((p) => p !== "/" && !inbound.get(p));
console.log(`Link check: ${pages.size} pages, ${broken.length} broken link(s), ${orphans.length} page(s) with no inbound link`);
for (const b of broken) console.error(`  broken: ${b.from} → ${b.href}`);
for (const o of orphans) console.error(`  orphan: ${o}`);
if (broken.length || orphans.length) process.exit(1);
