import Link from "next/link";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { canDownloadData } from "@/features/auth/permissions";
import { requireUser } from "@/server/auth";
import { formatWhen, inr } from "@/server/format";
import { listActivities, listLeads, listRenewals, ratesAreStale, salesSummary } from "@/server/store";

export default async function DeskPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  const leads = listLeads();
  const summary = salesSummary();
  const renewals = listRenewals();
  const activity = listActivities(undefined, 8);
  const openLeads = leads.filter((lead) => lead.status === "new" || lead.status === "contacted").length;
  return (
    <>
      <PageHeader title="Desk" lede="What needs a person today: new leads, quotes waiting on a customer, samples in the lab, and renewals." />
      <Banner error={query.error} ok={query.ok} extra={ratesAreStale() ? "Exchange rates are older than a week. Update them before the next quotation." : undefined} />
      <section className="grid stats">
        <article className="card stat"><span>Open leads</span><strong>{openLeads}</strong></article>
        <article className="card stat"><span>Approved sales</span><strong>{inr(summary.approvedInr)}</strong></article>
        <article className="card stat"><span>Open receivables</span><strong>{inr(summary.receivablesInr)}</strong></article>
        <article className="card stat"><span>Testing margin</span><strong>{inr(summary.testingMarginInr)}</strong></article>
      </section>
      <section className="grid two" style={{ marginTop: 14 }}>
        <article className="card">
          <h2>Recent activity</h2>
          {activity.length === 0 ? <p className="muted">Nothing recorded yet.</p> : (
            <table>
              <tbody>
                {activity.map((item) => (
                  <tr key={item.id}>
                    <td>{item.summary}<div className="muted">{item.actor_label} · {formatWhen(item.created_at)}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>
        <article className="card">
          <h2>Renewals inside 45 days</h2>
          {renewals.length === 0 ? <p className="muted">No renewal dates in the window.</p> : (
            <ul>
              {renewals.map((item) => (
                <li key={item.id}><Link href={`/customers/${item.customer_id}`}>{item.company_name}</Link> · {item.name} · {item.renewal_on}</li>
              ))}
            </ul>
          )}
          <p style={{ marginTop: 16 }}>
            {canDownloadData(user) ? (
              <Link className="btn secondary" href="/api/export/customers">Download customers</Link>
            ) : (
              <span className="muted">Full downloads need an admin to grant permission. You can still open files on a job.</span>
            )}
          </p>
        </article>
      </section>
    </>
  );
}
