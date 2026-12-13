import Link from "next/link";
import { requireAdmin } from "@/admin/auth";
import { listLeads, parseFilters, type LeadFilters } from "@/admin/leads";
import { PageTitle, StatusBadge, btnPrimary, btnSecondary, industryLabel, input, when } from "@/admin/ui";
import { INDUSTRIES } from "@/leads/options";
import { LEAD_STATUSES } from "@/leads/server/db";

const qs = (f: LeadFilters, patch: Partial<LeadFilters> = {}) => {
  const m = { ...f, ...patch };
  const p = new URLSearchParams();
  if (m.status) p.set("status", m.status);
  if (m.industry) p.set("industry", m.industry);
  if (m.q) p.set("q", m.q);
  if (m.page > 1) p.set("page", String(m.page));
  const s = p.toString();
  return s ? `?${s}` : "";
};

export default async function Leads({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const f = parseFilters(await searchParams);
  const { items, total, pages } = await listLeads(f);
  return (
    <>
      <PageTitle title="Leads" sub={`${total} ${total === 1 ? "lead" : "leads"}${f.status ? "" : " (spam hidden)"}`}>
        <a href={`/admin/leads/export${qs({ ...f, page: 1 })}`} className={btnSecondary}>
          Export CSV
        </a>
      </PageTitle>
      <form className="mb-5 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={f.q} placeholder="Name, phone, business, email or ref" aria-label="Search leads" className={`${input} w-72`} />
        <select name="status" defaultValue={f.status ?? ""} aria-label="Status" className={input}>
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
        <select name="industry" defaultValue={f.industry ?? ""} aria-label="Industry" className={input}>
          <option value="">All industries</option>
          {INDUSTRIES.map((i) => (
            <option key={i.value} value={i.value}>
              {i.label}
            </option>
          ))}
        </select>
        <button type="submit" className={btnPrimary}>
          Filter
        </button>
        {f.q || f.status || f.industry ? (
          <Link href="/admin/leads" className={`${btnSecondary} text-text-2`}>
            Clear
          </Link>
        ) : null}
      </form>
      <div className="overflow-x-auto rounded-l bg-surface shadow-edge">
        <table className="w-full min-w-[760px] text-small">
          <thead className="border-b border-line text-left text-caption text-text-3">
            <tr>
              <th className="px-4 py-3 font-[560]">Received</th>
              <th className="px-4 py-3 font-[560]">Name</th>
              <th className="px-4 py-3 font-[560]">WhatsApp</th>
              <th className="px-4 py-3 font-[560]">Industry</th>
              <th className="px-4 py-3 font-[560]">Source</th>
              <th className="px-4 py-3 font-[560]">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((l) => (
              <tr key={l.ref} className="hover:bg-surface-2">
                <td className="px-4 py-3 whitespace-nowrap text-text-3">{when(l.createdAt)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/leads/${l.ref}`} className="font-[560] hover:text-accent-text">
                    {l.name}
                  </Link>
                  {l.business ? <div className="text-caption text-text-3">{l.business}</div> : null}
                </td>
                <td className="px-4 py-3 whitespace-nowrap mono text-caption">{l.phone.e164}</td>
                <td className="px-4 py-3">{industryLabel(l.industry)}</td>
                <td className="px-4 py-3 text-text-3">{l.context.firstTouch?.utm?.source ?? l.context.utm?.source ?? l.context.page}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={l.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length ? <p className="px-4 py-10 text-center text-small text-text-3">No leads match.</p> : null}
      </div>
      {pages > 1 ? (
        <nav aria-label="Pages" className="mt-5 flex items-center gap-3 text-small">
          {f.page > 1 ? (
            <Link href={`/admin/leads${qs(f, { page: f.page - 1 })}`} className={btnSecondary}>
              Previous
            </Link>
          ) : null}
          <span className="text-text-3">
            Page {f.page} of {pages}
          </span>
          {f.page < pages ? (
            <Link href={`/admin/leads${qs(f, { page: f.page + 1 })}`} className={btnSecondary}>
              Next
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
