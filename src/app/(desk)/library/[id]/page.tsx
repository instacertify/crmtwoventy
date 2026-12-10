import { notFound } from "next/navigation";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { addTemplateLineAction, deleteTemplateLineAction, saveTemplateAction } from "@/server/actions/sales";
import { feeLabel } from "@/features/money/convert";
import { getTemplate, listCurrencies, listServices, templateLines } from "@/server/store";

export default async function TemplatePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) notFound();
  const query = await readQuery(searchParams);
  const lines = templateLines(id);
  const services = listServices();
  const currencies = listCurrencies();
  return (
    <>
      <PageHeader title={template.name} lede="Edit the words, the tax and the preset lines. New quotations copy this format." />
      <Banner error={query.error} ok={query.ok} />
      <form className="card stack" action={saveTemplateAction}>
        <input type="hidden" name="id" value={template.id} />
        <div className="fields">
          <label>Name<input name="name" defaultValue={template.name} required /></label>
          <label>Category
            <select name="category" defaultValue={template.category}>
              {["certification", "testing", "consulting", "registration"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>Validity days<input name="validityDays" type="number" defaultValue={template.validity_days} /></label>
          <label>Default GST %<input name="defaultTaxPercent" type="number" defaultValue={template.default_tax_percent} /></label>
          <label className="wide">Introduction<textarea name="intro" defaultValue={template.intro} /></label>
          <label className="wide">Terms<textarea name="terms" defaultValue={template.terms} /></label>
          <label className="wide">Bank details<textarea name="bankDetails" defaultValue={template.bank_details} /></label>
        </div>
        <button type="submit">Save format</button>
      </form>
      <article className="card" style={{ marginTop: 14 }}>
        <h2>Preset lines</h2>
        <table>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id}>
                <td>{feeLabel(line.fee_type)}</td>
                <td>{line.description}</td>
                <td className="num">{line.currency} {line.rate}</td>
                <td>{line.tax_percent}%</td>
                <td>
                  <form action={deleteTemplateLineAction}>
                    <input type="hidden" name="templateId" value={template.id} />
                    <input type="hidden" name="lineId" value={line.id} />
                    <button className="ghost" type="submit">Remove</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form action={addTemplateLineAction} className="fields" style={{ marginTop: 12 }}>
          <input type="hidden" name="templateId" value={template.id} />
          <label>Fee
            <select name="feeType">
              <option value="professional">Professional</option>
              <option value="government">Government</option>
              <option value="testing">Testing</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>Service
            <select name="serviceId" defaultValue="">
              <option value="">None</option>
              {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
            </select>
          </label>
          <label className="wide">Description<input name="description" required /></label>
          <label>Standard<input name="standardCode" /></label>
          <label>SAC<input name="sac" defaultValue="9983" /></label>
          <label>Qty<input name="quantity" type="number" step="0.01" defaultValue={1} /></label>
          <label>Rate<input name="rate" type="number" step="0.01" defaultValue={0} /></label>
          <label>Currency
            <select name="currency">{currencies.map((currency) => <option key={currency.code}>{currency.code}</option>)}</select>
          </label>
          <label>GST %<input name="taxPercent" type="number" step="0.01" defaultValue={template.default_tax_percent} /></label>
          <button type="submit">Add preset line</button>
        </form>
      </article>
    </>
  );
}
