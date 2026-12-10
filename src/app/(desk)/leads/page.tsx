import Link from "next/link";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { formatWhen } from "@/server/format";
import { listLeads } from "@/server/store";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const leads = listLeads();
  return (
    <>
      <PageHeader title="Leads" lede="Every enquiry lands here, whether it came from the website, IndiaMART, an ad, a call, or a consultant.">
        <Link className="btn" href="/leads/new">Capture a lead</Link>
      </PageHeader>
      <Banner error={query.error} ok={query.ok} />
      <article className="card">
        <table>
          <thead>
            <tr><th>When</th><th>Company</th><th>Contact</th><th>Source</th><th>Place</th><th>Status</th></tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td className="muted">{formatWhen(lead.created_at)}</td>
                <td><Link href={`/leads/${lead.id}`}>{lead.company_name}</Link></td>
                <td>{lead.contact_name}<div className="muted">{lead.phone}</div></td>
                <td>{lead.source_name}</td>
                <td>{[lead.city, lead.country].filter(Boolean).join(", ")}</td>
                <td><span className="pill">{lead.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {leads.length === 0 ? <p className="muted">No leads yet.</p> : null}
      </article>
    </>
  );
}
