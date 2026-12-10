import Link from "next/link";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { inr } from "@/server/format";
import { listQuotes } from "@/server/store";

export default async function QuotesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const quotes = listQuotes();
  return (
    <>
      <PageHeader title="Quotations" lede="Books stay in INR. A quotation can be presented in USD or another currency, and lines can mix currencies.">
        <Link className="btn" href="/quotations/new">New quotation</Link>
      </PageHeader>
      <Banner error={query.error} ok={query.ok} />
      <article className="card">
        <table>
          <thead><tr><th>Number</th><th>Customer</th><th>Title</th><th>Status</th><th>INR total</th><th>Zoho</th></tr></thead>
          <tbody>
            {quotes.map((quote) => (
              <tr key={quote.id}>
                <td><Link href={`/quotations/${quote.id}`}>{quote.number}</Link></td>
                <td>{quote.company_name}</td>
                <td>{quote.title}</td>
                <td><span className="pill">{quote.status}</span></td>
                <td className="num">{inr(quote.inr_total)}</td>
                <td>{quote.zoho_status || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </>
  );
}
