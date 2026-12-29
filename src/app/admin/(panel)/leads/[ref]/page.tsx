import Link from "next/link";
import { ArrowLeft } from "@/components/icons";
import { notFound } from "next/navigation";
import { noteAction, statusAction } from "@/admin/actions";
import { requireAdmin } from "@/admin/auth";
import { getLead } from "@/admin/leads";
import { Card, StatusBadge, btnPrimary, btnSecondary, industryLabel, input, sourceLabel, whenFull } from "@/admin/ui";
import { LEAD_STATUSES } from "@/leads/server/db";
import { replyLink } from "@/leads/server/notify";

function Row({ k, v }: { k: string; v?: React.ReactNode }) {
  if (v === undefined || v === null || v === "") return null;
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 py-2">
      <dt className="text-text-3">{k}</dt>
      <dd className="min-w-0 break-words">{v}</dd>
    </div>
  );
}

const utmText = (u?: Record<string, string | undefined>) =>
  u
    ? Object.entries(u)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}=${v}`)
        .join(" · ")
    : "";

export default async function LeadDetail({ params }: { params: Promise<{ ref: string }> }) {
  await requireAdmin();
  const { ref } = await params;
  const lead = await getLead(ref);
  if (!lead) notFound();
  const ft = lead.context.firstTouch;
  return (
    <>
      <Link href="/admin/leads" className="inline-flex items-center gap-1.5 text-small text-text-3 hover:text-text">
        <ArrowLeft /> Leads
      </Link>
      <div className="mt-3 mb-7 flex flex-wrap items-center gap-3">
        <h1 className="text-h2 font-[640]">{lead.name}</h1>
        <StatusBadge status={lead.status} />
        <span className="text-small text-text-3 mono">{lead.ref}</span>
        <a href={replyLink(lead)} target="_blank" rel="noopener" className={`${btnPrimary} ml-auto`}>
          Reply on WhatsApp
        </a>
      </div>
      <div className="grid gap-3 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-3">
          <Card>
            <h2 className="text-small font-[640]">Enquiry</h2>
            <dl className="mt-2 divide-y divide-line text-small">
              <Row k="Received" v={whenFull(lead.createdAt)} />
              <Row k="Business" v={lead.business} />
              <Row k="WhatsApp" v={<span className="mono">{lead.phone.e164}</span>} />
              <Row k="Email" v={lead.email ? <a href={`mailto:${lead.email}`} className="text-accent-text">{lead.email}</a> : undefined} />
              <Row k="Industry" v={industryLabel(lead.industry)} />
              <Row k="Enquiries from" v={lead.sources.map(sourceLabel).join(", ")} />
              <Row k="Website" v={lead.website} />
              <Row k="Automation" v={lead.automation} />
              <Row k="Size" v={lead.size} />
              <Row k="Message" v={lead.message ? <span className="whitespace-pre-wrap">{lead.message}</span> : undefined} />
              <Row k="Form" v={lead.form} />
              <Row k="Consent" v={`${lead.consent.text} (v${lead.consent.version})`} />
            </dl>
          </Card>
          <Card>
            <h2 className="text-small font-[640]">Where they came from</h2>
            <dl className="mt-2 divide-y divide-line text-small">
              <Row k="Form page" v={lead.context.page} />
              <Row k="Referrer" v={lead.context.referrer} />
              <Row k="UTM" v={utmText(lead.context.utm)} />
              <Row k="First visit" v={ft ? [ft.page, ft.at ? whenFull(new Date(ft.at)) : ""].filter(Boolean).join(" · ") : undefined} />
              <Row k="First referrer" v={ft?.referrer} />
              <Row k="First UTM" v={utmText(ft?.utm)} />
              <Row k="Time to fill" v={`${lead.fillSeconds} s`} />
            </dl>
          </Card>
          <Card>
            <h2 className="text-small font-[640]">Notifications</h2>
            <dl className="mt-2 divide-y divide-line text-small">
              {(["alertEmail", "confirmEmail", "webhook"] as const).map((c) => {
                const r = lead.notify?.[c];
                const label = { alertEmail: "Alert email", confirmEmail: "Confirmation email", webhook: "n8n webhook" }[c];
                return (
                  <Row
                    key={c}
                    k={label}
                    v={
                      !r ? (
                        <span className="text-text-3">{lead.notifyPending ? "pending" : "not sent"}</span>
                      ) : r.ok ? (
                        <span className="text-ok">sent</span>
                      ) : r.skipped ? (
                        <span className="text-text-3">skipped: {r.error}</span>
                      ) : (
                        <span className="text-bad">failed: {r.error}</span>
                      )
                    }
                  />
                );
              })}
            </dl>
          </Card>
        </div>
        <div className="grid content-start gap-3">
          <Card>
            <h2 className="text-small font-[640]">Status</h2>
            <form action={statusAction} className="mt-3 flex gap-2">
              <input type="hidden" name="ref" value={lead.ref} />
              <select name="status" defaultValue={lead.status} aria-label="Status" className={`${input} flex-1 capitalize`}>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button type="submit" className={btnSecondary}>
                Save
              </button>
            </form>
            {lead.statusHistory?.length ? (
              <ul className="mt-4 grid gap-1.5 text-caption text-text-3">
                {[...lead.statusHistory].reverse().map((h, i) => (
                  <li key={i}>
                    <span className="capitalize text-text-2">{h.status}</span> · {whenFull(h.at)}
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>
          <Card>
            <h2 className="text-small font-[640]">Notes</h2>
            <form action={noteAction} className="mt-3 grid gap-2">
              <input type="hidden" name="ref" value={lead.ref} />
              <textarea name="note" rows={3} required maxLength={2000} aria-label="New note" placeholder="Called, sent audit, follow up Monday…" className={`${input} h-auto py-2`} />
              <button type="submit" className={`${btnSecondary} justify-self-start`}>
                Add note
              </button>
            </form>
            {lead.notes?.length ? (
              <ul className="mt-4 grid gap-3">
                {[...lead.notes].reverse().map((n, i) => (
                  <li key={i} className="text-small">
                    <p className="whitespace-pre-wrap">{n.text}</p>
                    <p className="mt-0.5 text-caption text-text-3">{whenFull(n.at)}</p>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>
        </div>
      </div>
    </>
  );
}
