import Link from "next/link";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { recordPaymentAction } from "@/server/actions/delivery";
import { inr } from "@/server/format";
import { listQuotes, listReceivables, listZohoSync, salesSummary } from "@/server/store";

export default async function FinancePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const summary = salesSummary();
  const receivables = listReceivables();
  const quotes = listQuotes().filter((quote) => quote.status === "approved" || quote.status === "shared");
  const sync = listZohoSync();
  return (
    <>
      <PageHeader title="Sales and receivables" lede="Approved quotations are sales. Open invoice balances are receivables. A proforma waits in Zoho until the keys are connected." />
      <Banner error={query.error} ok={query.ok} />
      <section className="grid stats">
        <article className="card stat"><span>Approved sales</span><strong>{inr(summary.approvedInr)}</strong><span>{summary.approvedCount} quotations</span></article>
        <article className="card stat"><span>Waiting on approval</span><strong>{inr(summary.pipelineInr)}</strong></article>
        <article className="card stat"><span>Open receivables</span><strong>{inr(summary.receivablesInr)}</strong></article>
        <article className="card stat"><span>Testing margin</span><strong>{inr(summary.testingMarginInr)}</strong></article>
      </section>
      <section className="grid two" style={{ marginTop: 14 }}>
        <article className="card">
          <h2>Quotations</h2>
          <table>
            <tbody>
              {quotes.map((quote) => (
                <tr key={quote.id}>
                  <td><Link href={`/quotations/${quote.id}`}>{quote.number}</Link></td>
                  <td>{quote.company_name}</td>
                  <td>{quote.status}</td>
                  <td className="num">{inr(quote.inr_total)}</td>
                  <td>{quote.zoho_status || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2 style={{ marginTop: 16 }}>Zoho pushes</h2>
          {sync.length === 0 ? <p className="muted">No proforma has been queued yet.</p> : (
            <ul>{sync.map((item) => <li key={item.id}>{item.status}: {item.message}</li>)}</ul>
          )}
        </article>
        <article className="card">
          <h2>Receivables</h2>
          <table>
            <tbody>
              {receivables.map((row) => (
                <tr key={row.id}>
                  <td className="num">{row.invoice_number}<div className="muted">{row.company_name}</div></td>
                  <td>{row.status}</td>
                  <td className="num">{inr(row.balance_inr)}</td>
                  <td>
                    {row.balance_inr > 0 ? (
                      <form action={recordPaymentAction} className="stack">
                        <input type="hidden" name="receivableId" value={row.id} />
                        <input name="amount" type="number" step="0.01" placeholder="Collected" />
                        <button className="secondary" type="submit">Record</button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      </section>
    </>
  );
}
