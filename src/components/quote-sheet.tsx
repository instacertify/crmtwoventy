import { feeLabel } from "@/features/money/convert";
import { formatDay, inr, money } from "@/server/format";

type Line = {
  description: string;
  feeType: string;
  standardCode: string | null;
  sac: string | null;
  quantity: number;
  rate: number;
  currency: string;
  taxPercent: number;
  inrAmount: number;
  inrTax: number;
};

export function QuoteSheet({
  quote,
}: {
  quote: {
    number: string;
    title: string;
    companyName: string;
    contactName: string | null;
    country: string;
    city: string | null;
    presentationCurrency: string;
    validUntil: string | null;
    intro: string;
    terms: string;
    bankDetails: string;
    status: string;
    inrSubtotal: number;
    inrTax: number;
    inrTotal: number;
    presentationTotal: number;
    rateNote: string;
    lines: Line[];
  };
}) {
  const groups = ["professional", "government", "testing", "other"];
  return (
    <article className="sheet">
      <header>
        <img src="/brand/logo.webp" alt="Instacertify" />
        <div>
          <div className="kicker">Quotation</div>
          <strong className="num">{quote.number}</strong>
          <div className="muted">Valid until {formatDay(quote.validUntil)}</div>
          <div className="pill">{quote.status}</div>
        </div>
      </header>
      <h2>{quote.title}</h2>
      <p style={{ marginTop: 8 }}>{quote.intro}</p>
      <p style={{ marginTop: 12 }}>
        <strong>{quote.companyName}</strong>
        <br />
        {quote.contactName ? <>{quote.contactName}<br /></> : null}
        {[quote.city, quote.country].filter(Boolean).join(", ")}
      </p>
      {groups.map((fee) => {
        const lines = quote.lines.filter((line) => line.feeType === fee);
        if (!lines.length) return null;
        return (
          <section className="fee-block" key={fee}>
            <h3>{feeLabel(fee)}</h3>
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Standard</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>GST</th>
                  <th>Amount in INR</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => (
                  <tr key={`${line.description}-${index}`}>
                    <td>
                      {line.description}
                      {line.sac ? <div className="muted">SAC {line.sac}</div> : null}
                    </td>
                    <td>{line.standardCode || "—"}</td>
                    <td className="num">{line.quantity}</td>
                    <td className="num">{money(line.rate, line.currency)}</td>
                    <td className="num">{line.taxPercent}%</td>
                    <td className="num">{inr(line.inrAmount + line.inrTax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
      <p style={{ marginTop: 16 }}>
        <strong>Subtotal {inr(quote.inrSubtotal)}</strong>
        <br />
        GST {inr(quote.inrTax)}
        <br />
        <strong>Total {inr(quote.inrTotal)}</strong>
        {quote.presentationCurrency !== "INR" ? (
          <>
            <br />
            <strong>Quoted in {quote.presentationCurrency}: {money(quote.presentationTotal, quote.presentationCurrency)}</strong>
          </>
        ) : null}
      </p>
      <p className="muted" style={{ marginTop: 8 }}>{quote.rateNote}</p>
      <h3 style={{ marginTop: 18 }}>Terms</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>{quote.terms}</p>
      <h3 style={{ marginTop: 18 }}>Bank details</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>{quote.bankDetails}</p>
    </article>
  );
}
