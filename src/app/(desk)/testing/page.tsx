import { Banner, PageHeader, readQuery } from "@/components/ui";
import { saveLab, saveOffer, saveStandard } from "@/server/actions/delivery";
import { inr } from "@/server/format";
import { latestRateMap, listCurrencies, listLabs, listOffers, listStandards, suggestLabs } from "@/server/store";

export default async function TestingLibraryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const standards = listStandards();
  const labs = listLabs();
  const offers = listOffers();
  const currencies = listCurrencies();
  const { rates } = latestRateMap();
  const groups = new Map<string, typeof offers>();
  for (const offer of offers) {
    const key = `${offer.standard_id}::${offer.test_name}`;
    groups.set(key, [...(groups.get(key) ?? []), offer]);
  }
  return (
    <>
      <PageHeader title="Lab library" lede="The same test can be offered by several labs at different prices. The lower price in INR is marked so the case can be allocated there." />
      <Banner error={query.error} ok={query.ok} />
      <p className="muted" style={{ marginBottom: 12 }}>Sample labs in a fresh database are placeholders. Replace them with the labs you actually contract.</p>
      {[...groups.entries()].map(([key, rows]) => {
        let ranked: ReturnType<typeof suggestLabs> = [];
        let rateError = "";
        try {
          ranked = suggestLabs(rows[0].standard_id, rows[0].test_name);
        } catch (error) {
          rateError = error instanceof Error ? error.message : "Add the exchange rate for this price.";
        }
        return (
          <article className="card" key={key} style={{ marginBottom: 12 }}>
            <h2>{rows[0].standard_code} · {rows[0].test_name}</h2>
            {rateError ? <p className="banner bad">{rateError}</p> : null}
            <table>
              <thead><tr><th>Lab</th><th>Place</th><th>Purchase price</th><th>INR</th><th>Days</th></tr></thead>
              <tbody>
                {ranked.map((offer) => (
                  <tr key={offer.id} className={offer.best ? "best" : undefined}>
                    <td>{offer.labName} {offer.best ? <span className="pill good">Better price</span> : null}</td>
                    <td>{[offer.city, offer.country].filter(Boolean).join(", ")}</td>
                    <td className="num">{offer.currency} {offer.purchasePrice}</td>
                    <td className="num">{inr(offer.inr)}</td>
                    <td>{offer.tatDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        );
      })}
      <section className="grid stats">
        <form className="card stack" action={saveStandard}>
          <h2>Standard</h2>
          <label>Code<input name="code" required /></label>
          <label>Name<input name="name" required /></label>
          <label>Body<input name="body" placeholder="BIS, IEC, FCC" /></label>
          <button type="submit">Add standard</button>
        </form>
        <form className="card stack" action={saveLab}>
          <h2>Lab</h2>
          <label>Name<input name="name" required /></label>
          <label>Country<input name="country" required /></label>
          <label>City<input name="city" /></label>
          <label>Contact<input name="contact" /></label>
          <button type="submit">Add lab</button>
        </form>
        <form className="card stack" action={saveOffer}>
          <h2>Price</h2>
          <label>Lab<select name="labId">{labs.map((lab) => <option key={lab.id} value={lab.id}>{lab.name}</option>)}</select></label>
          <label>Standard<select name="standardId">{standards.map((standard) => <option key={standard.id} value={standard.id}>{standard.code}</option>)}</select></label>
          <label>Test name<input name="testName" required /></label>
          <label>Purchase price<input name="purchasePrice" type="number" step="0.01" required /></label>
          <label>Currency<select name="currency">{currencies.map((currency) => <option key={currency.code}>{currency.code}</option>)}</select></label>
          <label>Turnaround days<input name="tatDays" type="number" defaultValue={14} /></label>
          <button type="submit">Add price</button>
        </form>
        <article className="card">
          <h2>Rates used</h2>
          <p className="muted">Comparison uses the latest weekly rates. {rates.USD ? `1 USD = ${inr(rates.USD)}` : "Add a USD rate."}</p>
        </article>
      </section>
    </>
  );
}
