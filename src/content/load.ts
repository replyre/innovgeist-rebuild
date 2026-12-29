import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { collections, COLLECTION_NAMES, type CollectionName, type EntryData } from "./collections";

export const contentDir = () => path.resolve(process.cwd(), process.env.CONTENT_ROOT ?? "content");

export const publicDir = () => (process.env.CONTENT_ROOT ? path.join(contentDir(), "_public") : path.resolve(process.cwd(), "public"));

export type Entry<C extends CollectionName = CollectionName> = {
  collection: C;
  slug: string;
  file: string;
  url: string;
  data: EntryData<C>;
  body: string;
};

export type LoadIssue = { file: string; path: string; message: string };

export function splitFrontmatter(raw: string): { frontmatter: string; body: string } | null {
  const src = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(src);
  return m ? { frontmatter: m[1], body: m[2] } : null;
}

function readCollection<C extends CollectionName>(name: C, issues: LoadIssue[]): Entry<C>[] {
  const dir = path.join(contentDir(), name);
  if (!fs.existsSync(dir)) return [];
  const out: Entry<C>[] = [];
  const nested = (collections[name] as { nested?: boolean }).nested;
  const files = nested
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .flatMap((d) => fs.readdirSync(path.join(dir, d.name)).map((f) => `${d.name}/${f}`))
    : fs.readdirSync(dir);
  for (const fileName of files.sort()) {
    if (!fileName.endsWith(".mdx")) continue;
    const file = path.relative(process.cwd(), path.join(dir, fileName)).replace(/\\/g, "/");
    const slug = fileName.slice(0, -4);
    if (!slug.split("/").every((part) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(part))) {
      issues.push({ file, path: "(file name)", message: nested ? "folder and file names must be lowercase slugs" : "file name must be a lowercase slug" });
      continue;
    }
    const parts = splitFrontmatter(fs.readFileSync(path.join(dir, fileName), "utf8"));
    if (!parts) {
      issues.push({ file, path: "(file)", message: "missing --- frontmatter --- block at the top" });
      continue;
    }
    let raw: unknown;
    try {
      raw = parseYaml(parts.frontmatter);
    } catch (e) {
      issues.push({ file, path: "(frontmatter)", message: `invalid YAML: ${(e as Error).message.split("\n")[0]}` });
      continue;
    }
    const res = collections[name].schema.safeParse(raw);
    if (!res.success) {
      for (const i of res.error.issues) issues.push({ file, path: i.path.join(".") || "(root)", message: i.message });
      continue;
    }
    out.push({ collection: name, slug, file, url: collections[name].url(slug), data: res.data as EntryData<C>, body: parts.body });
  }
  return out;
}

export type ContentIndex = { entries: Entry[]; issues: LoadIssue[] };

export function loadAll(): ContentIndex {
  const issues: LoadIssue[] = [];
  const entries = COLLECTION_NAMES.flatMap((n) => readCollection(n, issues) as Entry[]);
  return { entries, issues };
}

let cache: ContentIndex | null = null;

function index(): ContentIndex {
  if (!cache || process.env.NODE_ENV === "development") {
    cache = loadAll();
    if (cache.issues.length) {
      const list = cache.issues.map((i) => `  ${i.file} › ${i.path}: ${i.message}`).join("\n");
      throw new Error(`Content has ${cache.issues.length} error(s). Run npm run content:check\n${list}`);
    }
  }
  return cache;
}

export function showDrafts(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";
}

export function isVisible(e: Entry): boolean {
  return (e.data as { status: string }).status === "published" || showDrafts();
}

export function getCollection<C extends CollectionName>(name: C): Entry<C>[] {
  return index().entries.filter((e): e is Entry<C> => e.collection === name && isVisible(e));
}

export function getEntry<C extends CollectionName>(name: C, slug: string): Entry<C> | undefined {
  return getCollection(name).find((e) => e.slug === slug);
}
