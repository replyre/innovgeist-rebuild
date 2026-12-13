import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { getData } from "../src/content/data";
import { loadAll } from "../src/content/load";

const args = process.argv.slice(2);
const dry = args.includes("--dry-run");
const all = args.includes("--all");
const sinceIdx = args.indexOf("--since");
const since = sinceIdx >= 0 ? args[sinceIdx + 1] : undefined;
const explicit = args.filter((a) => a.startsWith("/") || a.startsWith("https://"));

const site = getData("site");
const base = site.url.replace(/\/$/, "");
const keyFile = path.join("public", `${site.indexNowKey}.txt`);
if (!fs.existsSync(keyFile) || fs.readFileSync(keyFile, "utf8").trim() !== site.indexNowKey) {
  console.error(`IndexNow key file ${keyFile} is missing or does not match data/site.json`);
  process.exit(1);
}

const { entries } = loadAll();
const published = entries.filter((e) => (e.data as { status: string }).status === "published");
const toUrl = (p: string) => (p.startsWith("https://") ? p : `${base}${p === "/" ? "" : p}`);

let paths: string[] = explicit;
if (all) paths = ["/", ...published.map((e) => e.url)];
else if (since) {
  const changed = execFileSync("git", ["diff", "--name-only", since, "--", "content"], { encoding: "utf8" }).split("\n").filter(Boolean);
  const files = new Set(changed.map((f) => f.replace(/\\/g, "/")));
  paths = published.filter((e) => files.has(e.file)).map((e) => e.url);
  const redirects = getData("redirects");
  paths.push(...redirects.map((r) => r.from).filter((from) => !published.some((e) => e.url === from)));
}
const urlList = Array.from(new Set(paths.map(toUrl)));

if (!urlList.length) {
  console.log("IndexNow: nothing to submit");
  process.exit(0);
}
console.log(`IndexNow: ${urlList.length} URL(s)\n${urlList.map((u) => `  ${u}`).join("\n")}`);
if (dry) process.exit(0);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(base).host, key: site.indexNowKey, keyLocation: `${base}/${site.indexNowKey}.txt`, urlList }),
});
console.log(`IndexNow responded ${res.status} ${res.statusText}`);
if (res.status >= 400) process.exit(1);
