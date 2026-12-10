import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteSheet } from "@/components/quote-sheet";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { feeLabel } from "@/features/money/convert";
import {
  addQuoteLineAction,
  deleteQuoteLineAction,
  pushProformaAction,
  reopenQuoteAction,
  saveQuoteAction,
  shareQuoteAction,
} from "@/server/actions/sales";
import { convertQuoteAction, raiseInvoiceAction } from "@/server/actions/delivery";
import { appUrl } from "@/server/env";
import { getQuote, listCurrencies, listServices, projectsForCustomer, quoteLines, presentQuote } from "@/server/store";

export default async function QuotePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const quote = getQuote(id);
  if (!quote) notFound();
  const query = await readQuery(searchParams);
  const lines = quoteLines(id);
  const view = presentQuote(quote, lines);
  const currencies = listCurrencies();
  const services = listServices();
  const projects = projectsForCustomer(quote.customer_id);
  const share = quote.share_token ? `${appUrl()}/q/${quote.share_token}` : query.link;
  return (
    <>
      <PageHeader title={quote.number} lede={quote.company_name}>
        <Link className="btn ghost" href={`/customers/${quote.customer_id}`}>Customer profile</Link>
      </PageHeader>
      <Banner error={query.error} ok={query.ok} extra={query.link ? `Share this link: ${query.link}` : undefined} />
      <section className="grid two">
        <QuoteSheet quote={view} />
        <div className="stack">
          {quote.status === "draft" ? (
            <form className="card stack" action={saveQuoteAction}>
              <h2>Edit draft</h2>
              <input type="hidden" name="quoteId" value={quote.id} />
              <label>Title<input name="title" defaultValue={quote.title} /></label>
              <label>Presentation currency
                <select name="currency" defaultValue={quote.presentation_currency}>
                  {currencies.map((currency) => <option key={currency.code}>{currency.code}</option>)}
                </select>
              </label>
              <label>Valid until<input name="validUntil" type="date" defaultValue={quote.valid_until ?? ""} /></label>
              <label>Introduction<textarea name="intro" defaultValue={quote.intro} /></label>
              <label>Terms<textarea name="terms" defaultValue={quote.terms} /></label>
              <label>Bank details<textarea name="bankDetails" defaultValue={quote.bank_details} /></label>
              <label>Internal notes<textarea name="internalNotes" defaultValue={quote.internal_notes ?? ""} /></label>
              <p className="muted">Internal notes never appear on the customer link.</p>
              <button className="secondary" type="submit">Save draft</button>
            </form>
          ) : null}
          <article className="card stack">
            <h2>Customer decision</h2>
            {share ? <p className="num">{share}</p> : <p className="muted">Not shared yet.</p>}
            {quote.decision_note ? <p>Customer said: {quote.decision_note}</p> : null}
            {quote.status === "draft" ? (
              <form action={shareQuoteAction}>
                <input type="hidden" name="quoteId" value={quote.id} />
                <button type="submit">Share for approval</button>
              </form>
            ) : null}
            {quote.status === "rejected" ? (
              <form action={reopenQuoteAction}>
                <input type="hidden" name="quoteId" value={quote.id} />
                <button type="submit">Reopen as draft</button>
              </form>
            ) : null}
            {quote.status === "approved" ? (
              <>
                <form action={convertQuoteAction}>
                  <input type="hidden" name="quoteId" value={quote.id} />
                  <button type="submit">{projects.some((project) => project.quotation_id === quote.id) ? "Open project rooms" : "Open project rooms"}</button>
                </form>
                <form action={pushProformaAction}>
                  <input type="hidden" name="quoteId" value={quote.id} />
                  <button className="secondary" type="submit">Push proforma to Zoho Books</button>
                </form>
                <form action={raiseInvoiceAction}>
                  <input type="hidden" name="quoteId" value={quote.id} />
                  <button className="ghost" type="submit">Record invoice in receivables</button>
                </form>
                <p className="muted">Zoho status: {quote.zoho_status || "not pushed"}. Customer mapping uses company, phone, email, GSTIN and billing address.</p>
              </>
            ) : null}
          </article>
        </div>
      </section>
      {quote.status === "draft" ? (
        <article className="card" style={{ marginTop: 14 }}>
          <h2>Lines</h2>
          <table>
            <tbody>
              {lines.map((line) => (
                <tr key={line.id}>
                  <td>{feeLabel(line.fee_type)}</td>
                  <td>{line.description}</td>
                  <td className="num">{line.currency} {line.rate}</td>
                  <td>
                    <form action={deleteQuoteLineAction}>
                      <input type="hidden" name="quoteId" value={quote.id} />
                      <input type="hidden" name="lineId" value={line.id} />
                      <button className="ghost" type="submit">Remove</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <form action={addQuoteLineAction} className="fields" style={{ marginTop: 12 }}>
            <input type="hidden" name="quoteId" value={quote.id} />
            <label>Fee
              <select name="feeType">
                <option value="professional">Professional</option>
                <option value="government">Government</option>
                <option value="testing">Testing</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label>Service
              <select name="serviceId" defaultValue="">
                <option value="">None</option>
                {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
              </select>
            </label>
            <label className="wide">Description<input name="description" required /></label>
            <label>Standard<input name="standardCode" /></label>
            <label>SAC<input name="sac" /></label>
            <label>Qty<input name="quantity" type="number" step="0.01" defaultValue={1} /></label>
            <label>Rate<input name="rate" type="number" step="0.01" required /></label>
            <label>Currency
              <select name="currency">{currencies.map((currency) => <option key={currency.code}>{currency.code}</option>)}</select>
            </label>
            <label>GST %<input name="taxPercent" type="number" step="0.01" defaultValue={18} /></label>
            <button type="submit">Add line</button>
          </form>
        </article>
      ) : null}
    </>
  );
}
