import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { moveSample, saveProduct } from "@/server/actions/delivery";
import { TRACKING_STAGES, nextStage, stageLabel } from "@/features/testing/tracking";
import { appUrl } from "@/server/env";
import { formatWhen, inr, money } from "@/server/format";
import { getTestRequest, trackingEvents } from "@/server/store";

export default async function RequestPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const request = getTestRequest(id);
  if (!request) notFound();
  const query = await readQuery(searchParams);
  const events = trackingEvents(id);
  const upcoming = nextStage(request.status);
  const index = TRACKING_STAGES.findIndex((stage) => stage[0] === request.status);
  return (
    <>
      <PageHeader title={request.number} lede={`${request.test_name} · ${request.standard_code ?? "Standard not set"} · ${request.company_name}`}>
        <Link className="btn ghost" href={`/customers/${request.customer_id}`}>Customer</Link>
        {request.trace_code ? <Link className="btn secondary" href={`/labels/${request.trace_code}`}>8mm label</Link> : null}
      </PageHeader>
      <Banner error={query.error} ok={query.ok} />
      <section className="grid two">
        <article className="card">
          <h2>Where the sample is</h2>
          <div className="rail">
            {TRACKING_STAGES.map((stage, stageIndex) => (
              <div key={stage[0]} className={`step ${stageIndex < index ? "done" : ""} ${stageIndex === index ? "current" : ""}`}>
                <div className="dotwrap"><span className="dot" />{stageIndex < TRACKING_STAGES.length - 1 ? <span className="line" /> : null}</div>
                <div>
                  <strong>{stage[1]}</strong>
                  {events.filter((event) => event.status === stage[0]).map((event) => (
                    <div key={event.id} className="muted">{formatWhen(event.created_at)} · {event.actor_label}{event.note ? ` · ${event.note}` : ""}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </article>
        <div className="stack">
          <article className="card">
            <h2>Commercial record</h2>
            <p>Sold {money(request.sold_price ?? 0, request.sold_currency || "INR")} · {inr(request.sold_inr ?? 0)}</p>
            <p>Purchased {money(request.purchase_price ?? 0, request.purchase_currency || "INR")} · {inr(request.purchase_inr ?? 0)}</p>
            <p><strong>Margin {inr((request.sold_inr ?? 0) - (request.purchase_inr ?? 0))}</strong></p>
            <p className="muted">Lab: {request.lab_name}. These prices are not on the customer link or the QR page.</p>
            <p className="muted">Customer product link: {appUrl()}/collect/{request.share_token}</p>
            <p className="muted">Trace: {appUrl()}/trace/{request.trace_code}</p>
          </article>
          {upcoming ? (
            <form className="card stack" action={moveSample}>
              <h2>Move to {stageLabel(upcoming)}</h2>
              <input type="hidden" name="requestId" value={request.id} />
              <input type="hidden" name="to" value={upcoming} />
              <label>Note<textarea name="note" placeholder={upcoming === "sample_dispatched_by_customer" ? "Courier and airway bill" : "What changed"} /></label>
              {upcoming === "report_uploaded" ? (
                <>
                  <label>Report number<input name="reportNumber" required /></label>
                  <label>Report file<input name="reportFile" type="file" /></label>
                </>
              ) : null}
              <p className="muted">Public trace notes are visible to anyone who scans the label. Do not put prices in the note.</p>
              <button type="submit">Record this stage</button>
            </form>
          ) : <p className="banner good">Report is on the customer profile.</p>}
        </div>
      </section>
      <form className="card fields" action={saveProduct} style={{ marginTop: 14 }}>
        <h2 className="wide">Product information</h2>
        <input type="hidden" name="requestId" value={request.id} />
        <label>Product<input name="productName" defaultValue={request.product_name ?? ""} /></label>
        <label>Model<input name="productModel" defaultValue={request.product_model ?? ""} /></label>
        <label>Brand<input name="brand" defaultValue={request.brand ?? ""} /></label>
        <label>Manufacturer<input name="manufacturer" defaultValue={request.manufacturer ?? ""} /></label>
        <label>Country of origin<input name="countryOfOrigin" defaultValue={request.country_of_origin ?? ""} /></label>
        <label>Quantity<input name="quantity" defaultValue={request.quantity ?? ""} /></label>
        <label className="wide">Sample notes<textarea name="sampleNotes" defaultValue={request.sample_notes ?? ""} /></label>
        <button className="secondary" type="submit">Save product details</button>
      </form>
    </>
  );
}
