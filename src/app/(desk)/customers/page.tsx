import Link from "next/link";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { saveCustomer } from "@/server/actions/capture";
import { listCustomers } from "@/server/store";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const customers = listCustomers(query.q);
  return (
    <>
      <PageHeader title="Customers" lede="Each company has one profile. Quotes, rooms, files, tests, reports and billing stay attached to it." />
      <Banner error={query.error} ok={query.ok} />
      <form className="row-actions" style={{ marginBottom: 12 }}>
        <input name="q" defaultValue={query.q} placeholder="Search company, phone, city" />
        <button className="secondary" type="submit">Search</button>
      </form>
      <section className="grid two">
        <article className="card">
          <table>
            <thead><tr><th>Company</th><th>Place</th><th>Phone</th></tr></thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td><Link href={`/customers/${customer.id}`}>{customer.company_name}</Link></td>
                  <td>{[customer.city, customer.country].filter(Boolean).join(", ")}</td>
                  <td className="num">{customer.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
        <form className="card stack" action={saveCustomer}>
          <h2>New customer</h2>
          <label>Contact name<input name="contactName" required /></label>
          <label>Company<input name="companyName" required /></label>
          <label>Phone<input name="phone" required /></label>
          <label>Email<input name="email" type="email" /></label>
          <label>Country<input name="country" defaultValue="India" required /></label>
          <label>City<input name="city" /></label>
          <label>GSTIN<input name="gstin" /></label>
          <label>Billing address<textarea name="billingAddress" /></label>
          <button type="submit">Create profile</button>
        </form>
      </section>
    </>
  );
}
