import { validate } from "../src/content/validate";

const write = process.argv.includes("--write");
const { issues, entries } = validate({ write });
const errors = issues.filter((i) => i.level === "error");
const warnings = issues.filter((i) => i.level === "warning");

const group = (list: typeof issues) => {
  const byFile = new Map<string, string[]>();
  for (const i of list) byFile.set(i.file, [...(byFile.get(i.file) ?? []), i.message]);
  return [...byFile].map(([f, msgs]) => `  ${f}\n${msgs.map((m) => `    - ${m}`).join("\n")}`).join("\n");
};

console.log(`Content check: ${entries.length} file(s), ${errors.length} error(s), ${warnings.length} warning(s)`);
if (warnings.length) console.log(`\nWarnings\n${group(warnings)}`);
if (errors.length) {
  console.error(`\nErrors\n${group(errors)}`);
  process.exit(1);
}
if (write) console.log("\nRecorded published URLs in content/.published.json");
