import { Banner, PageHeader, readQuery } from "@/components/ui";
import { saveLead } from "@/server/actions/capture";
import { listServices, listSources } from "@/server/store";

export default async function NewLeadPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const sources = listSources();
  const services = listServices();
  return (
    <>
      <PageHeader title="Capture a lead" lede="Name, phone and company are required. If the country is India, city is required too." />
      <Banner error={query.error} ok={query.ok} />
      <form className="card stack" action={saveLead}>
        <div className="fields">
          <label>Name<input name="contactName" required /></label>
          <label>Phone<input name="phone" required /></label>
          <label>Company<input name="companyName" required /></label>
          <label>Email<input name="email" type="email" /></label>
          <label>Country<input name="country" defaultValue="India" required /></label>
          <label>City<input name="city" placeholder="Required for India" /></label>
          <label>Source
            <select name="source" required>
              {sources.map((source) => <option key={source.id} value={source.slug}>{source.name}</option>)}
            </select>
          </label>
          <label>Service
            <select name="service" defaultValue="">
              <option value="">Not sure yet</option>
              {services.map((service) => <option key={service.id} value={service.code}>{service.name}</option>)}
            </select>
          </label>
          <label className="wide">Message<textarea name="message" /></label>
        </div>
        <button type="submit">Save lead</button>
      </form>
    </>
  );
}
