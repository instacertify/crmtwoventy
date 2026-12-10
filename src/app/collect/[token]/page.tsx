import { notFound } from "next/navigation";
import { Banner, readQuery } from "@/components/ui";
import { submitProductLink } from "@/server/actions/delivery";
import { getTestRequestByToken, productPortal } from "@/server/store";

export default async function CollectPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await params;
  const request = getTestRequestByToken(token);
  if (!request) notFound();
  const view = productPortal(request);
  const query = await readQuery(searchParams);
  return (
    <div className="portal">
      <div className="portal-top"><img src="/brand/logo.webp" alt="Instacertify" /></div>
      <article className="sheet">
        <div className="kicker">Product details</div>
        <h1 style={{ marginTop: 8 }}>{view.number}</h1>
        <p className="lede">{view.testName}{view.standardCode ? ` · ${view.standardCode}` : ""}. Current stage: {view.statusLabel}.</p>
        <Banner error={query.error} ok={query.ok} />
        <form className="stack" action={submitProductLink} style={{ marginTop: 12 }}>
          <input type="hidden" name="token" value={token} />
          <label>Product name<input name="productName" defaultValue={view.productName ?? ""} required /></label>
          <label>Model<input name="productModel" defaultValue={view.productModel ?? ""} /></label>
          <label>Brand<input name="brand" defaultValue={view.brand ?? ""} /></label>
          <label>Manufacturer<input name="manufacturer" defaultValue={view.manufacturer ?? ""} /></label>
          <label>Country of origin<input name="countryOfOrigin" defaultValue={view.countryOfOrigin ?? ""} /></label>
          <label>Sample quantity<input name="quantity" defaultValue={view.quantity ?? ""} /></label>
          <label>Anything the lab should know<textarea name="sampleNotes" defaultValue={view.sampleNotes ?? ""} /></label>
          <button type="submit">Send details</button>
        </form>
      </article>
    </div>
  );
}
