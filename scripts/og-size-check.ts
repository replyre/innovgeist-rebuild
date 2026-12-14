import fs from "node:fs";
import path from "node:path";

const LIMIT = 300 * 1024;
const root = path.join(process.cwd(), ".next", "server", "app");

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

const images = walk(root).filter((f) => /\.png\.body$|opengraph-image.*\.body$/.test(f));
const rows = images.map((f) => ({ file: path.relative(root, f).replace(/\\/g, "/").replace(/\.body$/, ""), kb: fs.statSync(f).size / 1024 }));
const over = rows.filter((r) => r.kb * 1024 > LIMIT);
const max = rows.reduce((m, r) => (r.kb > m.kb ? r : m), { file: "-", kb: 0 });
console.log(`Share images: ${rows.length} checked, largest ${max.kb.toFixed(0)} KB (${max.file}), limit 300 KB`);
for (const r of over) console.error(`  over limit: ${r.file} ${r.kb.toFixed(0)} KB`);
if (over.length) process.exit(1);
