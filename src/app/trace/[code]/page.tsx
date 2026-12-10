import { notFound } from "next/navigation";
import { formatWhen } from "@/server/format";
import { getTestRequestByCode, tracePortal } from "@/server/store";

export default async function TracePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const request = getTestRequestByCode(code);
  if (!request) notFound();
  const view = tracePortal(request);
  return (
    <div className="portal">
      <div className="portal-top"><img src="/brand/logo.webp" alt="Instacertify" /></div>
      <article className="sheet">
        <div className="kicker">Trace {view.code}</div>
        <h1 style={{ marginTop: 8 }}>{view.productName || "Sample"}</h1>
        <p className="lede">{view.testName}{view.standardCode ? ` · ${view.standardCode}` : ""}</p>
        <p style={{ marginTop: 8 }}><span className="pill warn">{view.statusLabel}</span></p>
        <div className="rail" style={{ marginTop: 16 }}>
          {view.events.map((event, index) => (
            <div className="step done" key={`${event.label}-${index}`}>
              <div className="dotwrap"><span className="dot" /><span className="line" /></div>
              <div>
                <strong>{event.label}</strong>
                <div className="muted">{formatWhen(event.createdAt)}{event.note ? ` · ${event.note}` : ""}</div>
              </div>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}
