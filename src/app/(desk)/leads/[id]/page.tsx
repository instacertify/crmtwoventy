import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { convertLead, markLead } from "@/server/actions/capture";
import { getLead } from "@/server/store";

export default async function LeadPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const lead = getLead(id);
  if (!lead) notFound();
  const query = await readQuery(searchParams);
  return (
    <>
      <PageHeader title={lead.company_name} lede={`${lead.contact_name} · ${lead.phone} · ${lead.source_name}`}>
        {lead.customer_id ? <Link className="btn" href={`/customers/${lead.customer_id}`}>Open customer</Link> : null}
      </PageHeader>
      <Banner error={query.error} ok={query.ok} />
      <section className="grid two">
        <article className="card">
          <p>{[lead.city, lead.country].filter(Boolean).join(", ")}</p>
          <p>{lead.email}</p>
          <p style={{ marginTop: 8 }}>{lead.service_name || "Service not chosen"}</p>
          <p style={{ marginTop: 8 }}>{lead.message}</p>
          <p style={{ marginTop: 8 }}><span className="pill">{lead.status}</span></p>
        </article>
        <article className="card stack">
          <form action={markLead} className="stack">
            <input type="hidden" name="leadId" value={lead.id} />
            <label>Status
              <select name="status" defaultValue={lead.status}>
                {["new", "contacted", "qualified", "quoted", "won", "lost"].map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <button className="secondary" type="submit">Update status</button>
          </form>
          {lead.customer_id ? null : (
            <form action={convertLead}>
              <input type="hidden" name="leadId" value={lead.id} />
              <button type="submit">Create customer profile</button>
            </form>
          )}
        </article>
      </section>
    </>
  );
}
