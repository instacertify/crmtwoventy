import { Banner, PageHeader, readQuery } from "@/components/ui";
import { allocateTest } from "@/server/actions/delivery";
import { inr } from "@/server/format";
import { listCurrencies, listCustomers, listOffers, listProjects, suggestLabs } from "@/server/store";

export default async function NewRequestPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = await readQuery(Promise.resolve(params));
  const pair = typeof params.pair === "string" ? params.pair : "";
  const [standardId, ...nameParts] = pair.split("::");
  const testName = nameParts.join("::");
  const offers = listOffers();
  const pairs = [...new Map(offers.map((offer) => [`${offer.standard_id}::${offer.test_name}`, offer])).values()];
  const customers = listCustomers();
  const projects = listProjects();
  const currencies = listCurrencies();
  let ranked: ReturnType<typeof suggestLabs> = [];
  let rateError = "";
  try {
    if (standardId && testName) ranked = suggestLabs(standardId, testName);
  } catch (error) {
    rateError = error instanceof Error ? error.message : "Add the exchange rate before comparing labs.";
  }
  const customerId = query.customerId || customers[0]?.id || "";
  return (
    <>
      <PageHeader title="Allocate a test" lede="Compare lab purchase prices first. The customer link, created after allocation, never shows those prices." />
      <Banner error={query.error || rateError} ok={query.ok} />
      <form className="card fields" method="get">
        <label>Customer
          <select name="customerId" defaultValue={customerId}>
            {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.company_name}</option>)}
          </select>
        </label>
        <label>Project
          <select name="projectId" defaultValue={query.projectId}>
            <option value="">None</option>
            {projects.map((project) => <option key={project.id} value={project.id}>{project.number} · {project.company_name}</option>)}
          </select>
        </label>
        <label>Test
          <select name="pair" defaultValue={pair || (pairs[0] ? `${pairs[0].standard_id}::${pairs[0].test_name}` : "")}>
            {pairs.map((offer) => (
              <option key={`${offer.standard_id}-${offer.test_name}`} value={`${offer.standard_id}::${offer.test_name}`}>
                {offer.standard_code} · {offer.test_name}
              </option>
            ))}
          </select>
        </label>
        <label>Sold price<input name="soldPrice" type="number" step="0.01" defaultValue={query.soldPrice} required /></label>
        <label>Sold currency
          <select name="soldCurrency" defaultValue={query.soldCurrency}>
            {currencies.map((currency) => <option key={currency.code}>{currency.code}</option>)}
          </select>
        </label>
        <button className="secondary" type="submit">Compare prices</button>
      </form>
      {ranked.length ? (
        <article className="card" style={{ marginTop: 14 }}>
          <h2>Labs for {testName}</h2>
          <table>
            <tbody>
              {ranked.map((offer) => (
                <tr key={offer.id} className={offer.best ? "best" : undefined}>
                  <td>{offer.labName} {offer.best ? <span className="pill good">Better price</span> : null}<div className="muted">{offer.tatDays} days · {offer.currency} {offer.purchasePrice}</div></td>
                  <td className="num">{inr(offer.inr)}</td>
                  <td>
                    <form action={allocateTest}>
                      <input type="hidden" name="offerId" value={offer.id} />
                      <input type="hidden" name="customerId" value={customerId} />
                      <input type="hidden" name="projectId" value={query.projectId} />
                      <input type="hidden" name="soldPrice" value={query.soldPrice || "0"} />
                      <input type="hidden" name="soldCurrency" value={query.soldCurrency} />
                      <button type="submit">Allocate</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      ) : <p className="muted" style={{ marginTop: 12 }}>Choose a test and compare prices. The better INR price is marked before you allocate.</p>}
    </>
  );
}
