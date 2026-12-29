import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "../src/admin/password";

const KEYS_DIR = path.resolve("..", "..", "env keys", "innovgeist-sites");
const targets = [".env.local", path.join(KEYS_DIR, ".env.site")];
const password = randomBytes(18).toString("base64url");
const vars = { ADMIN_PASSWORD_HASH: hashPassword(password), ADMIN_SESSION_SECRET: randomBytes(48).toString("base64url") };

for (const file of targets) {
  if (!fs.existsSync(file)) {
    console.log(`skipped (missing): ${file}`);
    continue;
  }
  let text = fs.readFileSync(file, "utf8");
  for (const [k, v] of Object.entries(vars)) {
    const line = `${k}=${v}`;
    text = new RegExp(`^${k}=.*$`, "m").test(text) ? text.replace(new RegExp(`^${k}=.*$`, "m"), line) : `${text.replace(/\n?$/, "\n")}${line}\n`;
  }
  fs.writeFileSync(file, text);
  console.log(`updated: ${file}`);
}
const pwFile = path.join(KEYS_DIR, "admin-password.txt");
fs.writeFileSync(pwFile, `innovgeist.com/admin password (created ${new Date().toISOString().slice(0, 10)}):\n${password}\n`);
console.log(`password saved to: ${pwFile}`);
console.log("Add ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET to Vercel too. Changing the secret signs everyone out.");
