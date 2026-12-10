import { Banner, PageHeader, readQuery } from "@/components/ui";
import { addApiKey } from "@/server/actions/capture";
import { checkInstacertify } from "@/server/actions/delivery";
import { requireUser, takeFlash } from "@/server/auth";
import { appUrl, instacertifyConfigured, zohoConfigured } from "@/server/env";
import { listApiKeys, listSources } from "@/server/store";

export default async function IntegrationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  const freshKey = await takeFlash("new_api_key");
  const keys = listApiKeys();
  const sources = listSources();
  return (
    <>
      <PageHeader title="Instacertify and Zoho" lede="The website posts leads here. Zoho Books receives an approved quotation as a proforma, with the customer mapped across." />
      <Banner error={query.error} ok={query.ok} extra={freshKey ? `Copy this key now: ${freshKey}` : undefined} />
      <section className="grid two">
        <article className="card stack">
          <h2>Website lead API</h2>
          <p>POST {appUrl()}/api/v1/leads</p>
          <p className="muted">Header Authorization: Bearer &lt;key&gt;. Body: name, phone, companyName, country, and city when the country is India. Optional: email, source slug, service code, message.</p>
          <p>Instacertify site configured: {instacertifyConfigured() ? "yes" : "set INSTACERTIFY_API_BASE_URL"}</p>
          <form action={checkInstacertify}><button className="secondary" type="submit">Test Instacertify connection</button></form>
          <table>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id}><td>{key.name}</td><td className="num">{key.key_prefix}…</td><td>{key.source_name}</td></tr>
              ))}
            </tbody>
          </table>
          {user.role === "admin" ? (
            <form action={addApiKey} className="fields">
              <label>Key name<input name="name" required /></label>
              <label>Default source
                <select name="sourceId">{sources.map((source) => <option key={source.id} value={source.id}>{source.name}</option>)}</select>
              </label>
              <button type="submit">Create API key</button>
            </form>
          ) : null}
        </article>
        <article className="card stack">
          <h2>Zoho Books</h2>
          <p>Keys present: {zohoConfigured() ? "yes" : "not yet"}.</p>
          <p className="muted">Set ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN and ZOHO_ORG_ID in the environment. The push creates or reuses the Zoho contact from company, phone, email, GSTIN and billing address, then creates an estimate as the proforma in the quotation currency.</p>
          <p className="muted">Until those keys exist, pushing a proforma stores the payload and shows it under Sales and receivables. Nothing is pretended to have reached Zoho.</p>
        </article>
      </section>
    </>
  );
}
