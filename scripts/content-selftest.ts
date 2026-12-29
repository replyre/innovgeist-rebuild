import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { validate } from "../src/content/validate";

const FIXTURES = path.resolve("test/content-fixtures");
type Case = { name: string; expect: string; edit: (dir: string) => void };

const file = (dir: string, rel: string) => path.join(dir, rel);
const read = (dir: string, rel: string) => fs.readFileSync(file(dir, rel), "utf8").replace(/\r\n/g, "\n");
const write = (dir: string, rel: string, s: string) => {
  fs.mkdirSync(path.dirname(file(dir, rel)), { recursive: true });
  fs.writeFileSync(file(dir, rel), s);
};
const replace = (dir: string, rel: string, a: string | RegExp, b: string) => write(dir, rel, read(dir, rel).replace(a, b));
const append = (dir: string, rel: string, s: string) => write(dir, rel, read(dir, rel) + "\n" + s + "\n");

const RE = "industries/real-estate.mdx";
const UC = "use-cases/lead-follow-up-automation.mdx";
const BLOG = "blog/whatsapp-api-pricing-fixture.mdx";

const cases: Case[] = [
  { name: "answer outside 40–70 words", expect: "must be 40–70 words", edit: (d) => replace(d, RE, /answer: ".*"/, 'answer: "Too short."') },
  { name: "description too short", expect: "description must be 120–160 characters", edit: (d) => replace(d, RE, /description: ".*"/, 'description: "Short."') },
  { name: "seoTitle too long", expect: "seoTitle must be 60 characters or fewer", edit: (d) => replace(d, RE, /seoTitle: ".*"/, `seoTitle: "${"x".repeat(61)}"`) },
  { name: "fewer than 3 FAQs", expect: "needs 3–8 FAQs", edit: (d) => replace(d, RE, /faqs:[\s\S]*?(?=\n---)/, "faqs: []") },
  { name: "unknown frontmatter field", expect: "Unrecognized key", edit: (d) => replace(d, RE, "status: published", "status: published\nfoo: bar") },
  { name: "duplicate primaryKeyword", expect: "is already used by", edit: (d) => replace(d, "industries/clinics.mdx", /primaryKeyword: ".*"/, 'primaryKeyword: "real estate crm fixture"') },
  { name: "missing reference", expect: 'leadsTo: "nope" does not exist', edit: (d) => replace(d, "tools/whatsapp-link-generator.mdx", "leadsTo: lead-follow-up-automation", "leadsTo: nope") },
  { name: "missing author", expect: 'author: "nobody" does not exist', edit: (d) => replace(d, UC, "author: rahul-gupta", "author: nobody") },
  {
    name: "broken two-way link",
    expect: "does not list this industry back",
    edit: (d) => write(d, "industries/salons.mdx", read(d, RE).replace(/primaryKeyword: ".*"/, 'primaryKeyword: "salon fixture"').replace("Real estate agencies", "Salons")),
  },
  { name: "unsourced number", expect: "unsourced number", edit: (d) => append(d, UC, "Most leads get a reply in 5 minutes.") },
  { name: "banned phrase", expect: 'banned phrase "a leading"', edit: (d) => append(d, UC, "We are a leading automation agency.") },
  { name: "component not allowed", expect: "<Foo> is not an allowed component", edit: (d) => append(d, UC, "<Foo />") },
  { name: "import statement", expect: "import/export statements are not allowed", edit: (d) => append(d, UC, 'import X from "y"') },
  { name: "raw expression", expect: "{expressions} are not allowed", edit: (d) => append(d, UC, "{1 + 1}") },
  { name: "broken internal link", expect: "broken internal link /automation/nope", edit: (d) => append(d, UC, "See [this](/automation/nope).") },
  { name: "source id out of range", expect: "points to source 3", edit: (d) => replace(d, BLOG, '<Source id="1" />', '<Source id="3" />') },
  { name: "PriceTable with unknown plan", expect: "no such plan", edit: (d) => append(d, UC, '<PriceTable plan="gold" />') },
  { name: "image without alt", expect: "has no alt text", edit: (d) => append(d, UC, "![](/content/use-cases/x.png)") },
  { name: "updated before published", expect: "updated is earlier than published", edit: (d) => replace(d, UC, "updated: 2026-12-10", "updated: 2026-11-01") },
  { name: "updated in the future", expect: "is in the future", edit: (d) => replace(d, UC, "updated: 2026-12-10", "updated: 2099-01-01") },
  { name: "pricing post review cadence", expect: 'pricing posts must use reviewEvery "30d"', edit: (d) => replace(d, BLOG, "reviewEvery: 30d", "reviewEvery: 90d") },
  {
    name: "orphan page",
    expect: "orphan",
    edit: (d) =>
      write(d, "tools/review-link.mdx", read(d, "tools/whatsapp-link-generator.mdx").replace(/primaryKeyword: ".*"/, 'primaryKeyword: "review link fixture"')),
  },
  {
    name: "published page linking to a draft",
    expect: "is not published yet",
    edit: (d) => replace(d, "tools/whatsapp-link-generator.mdx", "status: published", "status: draft"),
  },
  { name: "removed URL without redirect", expect: "add a redirect", edit: (d) => write(d, ".published.json", JSON.stringify(["/blog/gone"])) },
  {
    name: "named client without permission",
    expect: "needs permissionRef",
    edit: (d) =>
      write(
        d,
        "case-studies/acme.mdx",
        read(d, UC)
          .replace(/^og[A-Za-z]+:.*\n/gm, "")
          .replace(/problem:[\s\S]*?offer: follow-up-engine\n/, 'client: "Acme"\nclientPermission: named\nindustry: real-estate\nuseCases: [lead-follow-up-automation]\nmarket: ae\nperiod: "Jan 2027"\n')
          .replace(/primaryKeyword: ".*"/, 'primaryKeyword: "acme fixture"')
          .replace(/faqs:[\s\S]*?(?=\n---)/, "faqs: []"),
      ),
  },
];

function run(dir: string) {
  process.env.CONTENT_ROOT = dir;
  return validate().issues.filter((i) => i.level === "error");
}

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "content-selftest-"));
let failed = 0;

const base = path.join(tmpRoot, "base");
fs.cpSync(FIXTURES, base, { recursive: true });
const baseErrors = run(base);
if (baseErrors.length) {
  failed++;
  console.error(`FAIL valid fixtures should have 0 errors:\n${baseErrors.map((e) => `  ${e.file}: ${e.message}`).join("\n")}`);
} else console.log("ok   valid fixtures pass");

cases.forEach((c, i) => {
  const dir = path.join(tmpRoot, String(i));
  fs.cpSync(FIXTURES, dir, { recursive: true });
  c.edit(dir);
  const errors = run(dir);
  if (errors.some((e) => e.message.includes(c.expect))) console.log(`ok   ${c.name}`);
  else {
    failed++;
    console.error(`FAIL ${c.name}: expected an error containing "${c.expect}"\n${errors.map((e) => `       got: ${e.message}`).join("\n") || "       got: no errors"}`);
  }
});

fs.rmSync(tmpRoot, { recursive: true, force: true });
console.log(`\n${cases.length + 1 - failed}/${cases.length + 1} passed`);
if (failed) process.exit(1);
