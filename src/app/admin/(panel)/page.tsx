import Link from "next/link";
import { requireAdmin } from "@/admin/auth";
import { leadStats } from "@/admin/leads";
import { Card, PageTitle, StatusBadge, industryLabel, when } from "@/admin/ui";
import { LEAD_STATUSES } from "@/leads/server/db";

export default async function Overview() {
  await requireAdmin();
  const s = await leadStats();
  const statusCount = (st: string) => s.byStatus.find((b) => b._id === st)?.n ?? 0;
  const kpis = [
    { label: "Today", n: s.today },
    { label: "Last 7 days", n: s.week },
    { label: "Last 30 days", n: s.month },
    { label: "All time", n: s.total },
  ];
  return (
    <>
      <PageTitle title="Overview" sub="Leads from the site forms. Spam is excluded from the counts." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <p className="text-caption text-text-3">{k.label}</p>
            <p className="mt-1 text-h2 font-[640] mono">{k.n}</p>
          </Card>
        ))}
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Card>
          <h2 className="text-small font-[640]">By status</h2>
          <ul className="mt-3 grid gap-2">
            {LEAD_STATUSES.map((st) => (
              <li key={st} className="flex items-center justify-between">
                <Link href={`/admin/leads?status=${st}`}>
                  <StatusBadge status={st} />
                </Link>
                <span className="text-small mono">{statusCount(st)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="text-small font-[640]">By industry</h2>
          <Breakdown rows={s.byIndustry.map((r) => ({ label: industryLabel(r._id ?? ""), n: r.n, href: `/admin/leads?industry=${r._id}` }))} />
        </Card>
        <Card>
          <h2 className="text-small font-[640]">By source</h2>
          <p className="text-caption text-text-3">First-touch UTM source</p>
          <Breakdown rows={s.bySource.map((r) => ({ label: r._id ?? "direct / unknown", n: r.n }))} />
        </Card>
      </div>
      <Card className="mt-3">
        <div className="flex items-center justify-between">
          <h2 className="text-small font-[640]">Latest leads</h2>
          <Link href="/admin/leads" className="text-small text-accent-text">
            All leads
          </Link>
        </div>
        {s.latest.length ? (
          <ul className="mt-3 divide-y divide-line">
            {s.latest.map((l) => (
              <li key={l.ref}>
                <Link href={`/admin/leads/${l.ref}`} className="flex items-center gap-4 py-2.5 hover:bg-surface-2">
                  <span className="w-28 shrink-0 text-caption text-text-3">{when(l.createdAt)}</span>
                  <span className="min-w-0 flex-1 truncate text-small">
                    <span className="font-[560]">{l.name}</span>
                    {l.business ? <span className="text-text-3"> · {l.business}</span> : null}
                  </span>
                  <span className="hidden text-caption text-text-3 sm:inline">{industryLabel(l.industry)}</span>
                  <StatusBadge status={l.status} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-small text-text-3">No leads yet. Submissions from the site form appear here.</p>
        )}
      </Card>
    </>
  );
}

function Breakdown({ rows }: { rows: { label: string; n: number; href?: string }[] }) {
  if (!rows.length) return <p className="mt-3 text-small text-text-3">No data yet.</p>;
  const max = Math.max(...rows.map((r) => r.n));
  return (
    <ul className="mt-3 grid gap-2">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-small">
          {r.href ? (
            <Link href={r.href} className="truncate hover:text-accent-text">
              {r.label}
            </Link>
          ) : (
            <span className="truncate">{r.label}</span>
          )}
          <span className="mono">{r.n}</span>
          <span className="col-span-2 h-1 rounded-full bg-surface-3">
            <span className="block h-1 rounded-full bg-a-400" style={{ width: `${(r.n / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
