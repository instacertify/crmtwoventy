import { Banner, PageHeader, readQuery } from "@/components/ui";
import { saveRequirement } from "@/server/actions/delivery";
import { listRequirements, listServices } from "@/server/store";

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const requirements = listRequirements();
  const services = listServices();
  return (
    <>
      <PageHeader title="Document library" lede="For a certification, list what the customer must send. The shared link asks only for those documents." />
      <Banner error={query.error} ok={query.ok} />
      <section className="grid two">
        <article className="card">
          <table>
            <thead><tr><th>Document</th><th>Service</th><th>Required</th></tr></thead>
            <tbody>
              {requirements.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}<div className="muted">{item.description}</div></td>
                  <td>{item.service_name || "Any"}</td>
                  <td>{item.required ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
        <form className="card stack" action={saveRequirement}>
          <h2>Add a requirement</h2>
          <label>Service
            <select name="serviceId" defaultValue="">
              <option value="">Any service</option>
              {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
            </select>
          </label>
          <label>Name<input name="name" required /></label>
          <label>What to send<textarea name="description" /></label>
          <label>Required <input name="required" type="checkbox" defaultChecked /></label>
          <button type="submit">Add to library</button>
        </form>
      </section>
    </>
  );
}
