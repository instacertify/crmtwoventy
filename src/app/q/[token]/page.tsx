import { notFound } from "next/navigation";
import { QuoteSheet } from "@/components/quote-sheet";
import { Banner, readQuery } from "@/components/ui";
import { decideQuoteAction } from "@/server/actions/sales";
import { getQuoteByToken, presentQuote, quoteLines } from "@/server/store";

export default async function PublicQuotePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await params;
  const quote = getQuoteByToken(token);
  if (!quote) notFound();
  const view = presentQuote(quote, quoteLines(quote.id));
  const query = await readQuery(searchParams);
  return (
    <div className="portal">
      <div className="portal-top"><img src="/brand/logo.webp" alt="Instacertify" /></div>
      <Banner error={query.error} ok={query.ok} />
      <QuoteSheet quote={view} />
      {quote.status === "shared" ? (
        <form className="card stack" action={decideQuoteAction} style={{ marginTop: 14 }}>
          <h2>Your decision</h2>
          <input type="hidden" name="token" value={token} />
          <label>Comment<textarea name="note" placeholder="Optional note for the Instacertify team" /></label>
          <div className="row-actions">
            <button name="decision" value="approved" type="submit">Approve</button>
            <button name="decision" value="rejected" className="bad" type="submit">Do not approve</button>
          </div>
        </form>
      ) : (
        <p className="banner good" style={{ marginTop: 14 }}>
          {quote.status === "approved" ? "This quotation is approved." : quote.status === "rejected" ? "This quotation was not approved." : "This quotation is not open for a decision."}
        </p>
      )}
    </div>
  );
}
