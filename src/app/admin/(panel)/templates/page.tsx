import { requireAdmin } from "@/admin/auth";
import { PageTitle, when } from "@/admin/ui";
import { templateRequestsCollection } from "@/leads/server/db";

export default async function TemplateRequests() {
  await requireAdmin();
  const col = await templateRequestsCollection();
  const [items, total, people] = await Promise.all([
    col.find({}).sort({ createdAt: -1 }).limit(200).toArray(),
    col.countDocuments({}),
    col.distinct("email"),
  ]);
  return (
    <>
      <PageTitle title="Template requests" sub={`${total} ${total === 1 ? "request" : "requests"} from ${people.length} ${people.length === 1 ? "person" : "people"} · latest 200`} />
      <div className="overflow-x-auto rounded-l bg-surface shadow-edge">
        <table className="w-full min-w-[760px] text-small">
          <thead className="border-b border-line text-left text-caption text-text-3">
            <tr>
              <th className="px-4 py-3 font-[560]">Received</th>
              <th className="px-4 py-3 font-[560]">Email</th>
              <th className="px-4 py-3 font-[560]">Name</th>
              <th className="px-4 py-3 font-[560]">WhatsApp</th>
              <th className="px-4 py-3 font-[560]">Template</th>
              <th className="px-4 py-3 font-[560]">Delivery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((r) => (
              <tr key={String(r._id)} className="hover:bg-surface-2">
                <td className="px-4 py-3 whitespace-nowrap text-text-3">{when(r.createdAt)}</td>
                <td className="px-4 py-3">
                  <a href={`mailto:${r.email}`} className="font-[560] hover:text-accent-text">
                    {r.email}
                  </a>
                </td>
                <td className="px-4 py-3">{r.name ?? ""}</td>
                <td className="px-4 py-3 whitespace-nowrap mono text-caption">{r.phone ? <a href={`https://wa.me/${r.phone.e164.replace(/\D/g, "")}`}>{r.phone.e164}</a> : ""}</td>
                <td className="px-4 py-3">
                  {r.templateTitle}
                  <div className="text-caption text-text-3">{r.platform}</div>
                </td>
                <td className="px-4 py-3">{!r.delivery ? <span className="text-text-3">pending</span> : r.delivery.ok ? <span className="text-ok">sent</span> : <span className="text-bad" title={r.delivery.error}>failed</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length ? <p className="px-4 py-10 text-center text-small text-text-3">No template requests yet.</p> : null}
      </div>
    </>
  );
}
