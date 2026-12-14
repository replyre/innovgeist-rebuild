import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();
const APP = path.join(ROOT, ".next", "server", "app", "en");
const STATIC = path.join(ROOT, ".next");
const KB = 1024;
const BUDGET = { firstLoadJs: 170 * KB, fonts: 100 * KB, cssPerPage: 30 * KB };

const gz = (file: string) => zlib.gzipSync(fs.readFileSync(file), { level: 9 }).length;
const sizeCache = new Map<string, number>();
const gzOf = (urlPath: string) => {
  if (!sizeCache.has(urlPath)) {
    const f = path.join(STATIC, urlPath.replace(/^\/_next\//, "").replace(/\?.*$/, ""));
    sizeCache.set(urlPath, fs.existsSync(f) ? gz(f) : 0);
  }
  return sizeCache.get(urlPath)!;
};

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
}

const rows: { page: string; js: number; css: number; scripts: number }[] = [];
for (const file of walk(APP)) {
  const meta = file.replace(/\.html$/, ".meta");
  if (fs.existsSync(meta) && /"status":\s*404/.test(fs.readFileSync(meta, "utf8"))) continue;
  const html = fs.readFileSync(file, "utf8");
  const js = new Set([...html.matchAll(/<script([^>]*)src="(\/_next\/static\/[^"]+\.js[^"]*)"([^>]*)>/g)].filter((m) => !/nomodule/i.test(m[1] + m[3])).map((m) => m[2]));
  const css = new Set([...html.matchAll(/<link[^>]+href="(\/_next\/static\/[^"]+\.css[^"]*)"/g)].map((m) => m[1]));
  const page = "/" + path.relative(APP, file).replace(/\\/g, "/").replace(/\.html$/, "").replace(/(^|\/)index$/, "");
  rows.push({
    page: page === "/" ? "/" : page.replace(/\/$/, ""),
    js: [...js].reduce((n, u) => n + gzOf(u), 0),
    css: [...css].reduce((n, u) => n + gzOf(u), 0),
    scripts: js.size,
  });
}

const media = path.join(STATIC, "static", "media");
const fonts = fs.existsSync(media) ? fs.readdirSync(media).filter((f) => f.endsWith(".woff2")) : [];
const preloaded = new Set<string>();
for (const file of walk(APP)) for (const m of fs.readFileSync(file, "utf8").matchAll(/href="\/_next\/static\/media\/([^"]+\.woff2)"/g)) preloaded.add(m[1]);
const fontBytes = [...preloaded].reduce((n, f) => n + fs.statSync(path.join(media, f)).size, 0);

const over = rows.filter((r) => r.js > BUDGET.firstLoadJs || r.css > BUDGET.cssPerPage);
rows.sort((a, b) => b.js - a.js);
const k = (n: number) => `${(n / KB).toFixed(0)} KB`;
console.log(`Budget: ${rows.length} pages, largest first-load JS ${rows[0] ? `${k(rows[0].js)} (${rows[0].page})` : "n/a"} of ${k(BUDGET.firstLoadJs)}; preloaded fonts ${k(fontBytes)} of ${k(BUDGET.fonts)} (${preloaded.size} of ${fonts.length} files)`);
for (const r of rows.slice(0, 6)) console.log(`  ${k(r.js).padStart(7)} JS  ${k(r.css).padStart(6)} CSS  ${r.page}`);
for (const r of over) console.log(`  OVER: ${r.page} JS ${k(r.js)}, CSS ${k(r.css)}`);
if (fontBytes > BUDGET.fonts) console.log(`  OVER: preloaded fonts ${k(fontBytes)}`);
if (over.length || fontBytes > BUDGET.fonts) process.exit(1);
