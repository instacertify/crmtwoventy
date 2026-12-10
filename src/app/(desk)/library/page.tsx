import Link from "next/link";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { saveTemplateAction } from "@/server/actions/sales";
import { listTemplates } from "@/server/store";

const starter = {
  intro: "Thank you for asking Instacertify to handle this work. Professional fees, government fees and laboratory testing are quoted separately, in writing, before anything starts.",
  terms: "This quotation is valid for the period shown.\nWork starts only after you approve it.\nGovernment fees follow the regulator's current schedule and can change if that schedule changes.\nLaboratory charges are booked at the lab named after the sample details are confirmed.\nGST is charged as shown on each line.",
  bank: "Account name: Instacertify\nBank, account number, IFSC and branch: edit these in the library before a quotation is shared.\nThis sample block is not a live bank account.",
};

export default async function LibraryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await readQuery(searchParams);
  const templates = listTemplates();
  return (
    <>
      <PageHeader title="Quotation library" lede="Formats stay editable. A sent quotation keeps the wording it was given, so later library edits do not rewrite it." />
      <Banner error={query.error} ok={query.ok} />
      <section className="grid two">
        <article className="card">
          <table>
            <tbody>
              {templates.map((template) => (
                <tr key={template.id}>
                  <td><Link href={`/library/${template.id}`}>{template.name}</Link></td>
                  <td>{template.category}</td>
                  <td>{template.validity_days} days</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
        <form className="card stack" action={saveTemplateAction}>
          <h2>New format</h2>
          <label>Name<input name="name" required /></label>
          <label>Category
            <select name="category">
              <option value="certification">certification</option>
              <option value="testing">testing</option>
              <option value="consulting">consulting</option>
              <option value="registration">registration</option>
            </select>
          </label>
          <label>Validity days<input name="validityDays" type="number" defaultValue={15} /></label>
          <label>Default GST %<input name="defaultTaxPercent" type="number" defaultValue={18} /></label>
          <label>Introduction<textarea name="intro" defaultValue={starter.intro} /></label>
          <label>Terms<textarea name="terms" defaultValue={starter.terms} /></label>
          <label>Bank details<textarea name="bankDetails" defaultValue={starter.bank} /></label>
          <button type="submit">Save format</button>
        </form>
      </section>
    </>
  );
}
