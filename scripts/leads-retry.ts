import { closeLeads, leadsCollection } from "../src/leads/server/db";
import { failedChannels, notifyLead } from "../src/leads/server/notify";

const dry = process.argv.includes("--dry-run");
const col = await leadsCollection();
const pending = await col.find({ notifyPending: true, createdAt: { $lte: new Date(Date.now() - 120_000) } }).sort({ createdAt: 1 }).limit(50).toArray();
console.log(`${pending.length} lead(s) with failed or missing notifications`);

for (const lead of pending) {
  const done = new Set(Object.entries(lead.notify ?? {}).filter(([, r]) => r.ok || r.skipped).map(([c]) => c));
  const todo = (["alertEmail", "confirmEmail", "webhook"] as const).filter((c) => !done.has(c));
  console.log(`  ${lead.ref}  ${lead.createdAt.toISOString()}  retry: ${todo.join(", ") || "none"}`);
  if (dry || !todo.length) {
    if (!dry) await col.updateOne({ _id: lead._id }, { $set: { notifyPending: false } });
    continue;
  }
  const result = await notifyLead(lead, todo);
  const notify = { ...lead.notify, ...result };
  const failed = failedChannels(notify);
  await col.updateOne({ _id: lead._id }, { $set: { notify, notifyPending: failed.length > 0 } });
  console.log(`    ${failed.length ? `still failing: ${failed.map((c) => `${c} (${notify[c]?.error})`).join("; ")}` : "sent"}`);
}
await closeLeads();
