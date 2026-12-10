import { Banner, PageHeader, readQuery } from "@/components/ui";
import { refreshRates, saveManualRate } from "@/server/actions/capture";
import { formatDay, inr } from "@/server/format";
import { listCurrencies, listRates, ratesAreStale } from "@/server/store";

export default async function RatesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const currencies = listCurrencies().filter((currency) => currency.code !== "INR");
  const rates = listRates();
  return (
    <>
      <PageHeader title="Exchange rates" lede="INR is the primary currency. Other currencies are converted with a rate that should be refreshed every week. Quotations keep the rate they were drafted with." />
      <Banner error={query.error} ok={query.ok} extra={ratesAreStale() ? "The latest rate is more than 7 days old." : undefined} />
      <section className="grid two">
        <article className="card">
          <table>
            <thead><tr><th>Currency</th><th>INR for 1 unit</th><th>Effective</th><th>Source</th></tr></thead>
            <tbody>
              {rates.map((rate) => (
                <tr key={rate.id}>
                  <td>{rate.currency}</td>
                  <td className="num">{inr(rate.inr_per_unit)}</td>
                  <td>{formatDay(rate.effective_on)}</td>
                  <td>{rate.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <form action={refreshRates} style={{ marginTop: 12 }}>
            <button type="submit">Update weekly rates</button>
          </form>
        </article>
        <form className="card stack" action={saveManualRate}>
          <h2>Enter a rate</h2>
          <label>Currency
            <select name="currency">{currencies.map((currency) => <option key={currency.code}>{currency.code}</option>)}</select>
          </label>
          <label>How many INR for 1 unit<input name="inrPerUnit" type="number" step="0.0001" required /></label>
          <button className="secondary" type="submit">Save rate</button>
        </form>
      </section>
    </>
  );
}
