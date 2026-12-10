import { Banner, PageHeader, readQuery } from "@/components/ui";
import { createQuoteAction } from "@/server/actions/sales";
import { listCurrencies, listCustomers, listTemplates } from "@/server/store";

export default async function NewQuotePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const customers = listCustomers();
  const templates = listTemplates();
  const currencies = listCurrencies();
  return (
    <>
      <PageHeader title="New quotation" lede="Pick a library format. The draft copies its wording and preset lines, then you can change them." />
      <Banner error={query.error} ok={query.ok} />
      <form className="card stack" action={createQuoteAction}>
        <label>Customer
          <select name="customerId" defaultValue={query.customerId} required>
            {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.company_name}</option>)}
          </select>
        </label>
        <label>Format
          <select name="templateId" defaultValue="">
            <option value="">Blank quotation</option>
            {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
          </select>
        </label>
        <label>Title<input name="title" required placeholder="BIS CRS for the Aurora speaker" /></label>
        <label>Presentation currency
          <select name="currency" defaultValue="INR">
            {currencies.map((currency) => <option key={currency.code}>{currency.code}</option>)}
          </select>
        </label>
        <button type="submit">Create draft</button>
      </form>
    </>
  );
}
