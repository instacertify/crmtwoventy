import { Banner, PageHeader, readQuery } from "@/components/ui";
import { addService, addSource } from "@/server/actions/capture";
import { listServices, listSources } from "@/server/store";

export default async function SourcesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const sources = listSources();
  const services = listServices();
  return (
    <>
      <PageHeader title="Sources and services" lede="Start with website, IndiaMART, Google Ads, Google search, phone calls and consultants. Add a source when a new channel appears." />
      <Banner error={query.error} ok={query.ok} />
      <section className="grid two">
        <article className="card">
          <h2>Lead sources</h2>
          <table>
            <tbody>
              {sources.map((source) => (
                <tr key={source.id}><td>{source.name}</td><td className="num">{source.slug}</td><td>{source.kind}</td></tr>
              ))}
            </tbody>
          </table>
          <form action={addSource} className="fields" style={{ marginTop: 12 }}>
            <label>New source<input name="name" required /></label>
            <label>Kind<input name="kind" placeholder="custom" /></label>
            <button type="submit">Add source</button>
          </form>
        </article>
        <article className="card">
          <h2>Services</h2>
          <table>
            <tbody>
              {services.map((service) => (
                <tr key={service.id}><td>{service.name}</td><td><span className="pill">{service.category}</span></td></tr>
              ))}
            </tbody>
          </table>
          <form action={addService} className="stack" style={{ marginTop: 12 }}>
            <div className="fields">
              <label>Service<input name="name" required /></label>
              <label>Category
                <select name="category">
                  <option value="certification">certification</option>
                  <option value="testing">testing</option>
                  <option value="consulting">consulting</option>
                  <option value="registration">registration</option>
                </select>
              </label>
              <label className="wide">Description<input name="description" /></label>
            </div>
            <button type="submit">Add service</button>
          </form>
        </article>
      </section>
    </>
  );
}
