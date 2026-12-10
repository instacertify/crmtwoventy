import QRCode from "qrcode";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth";
import { appUrl } from "@/server/env";
import { getTestRequestByCode } from "@/server/store";

export default async function LabelPage({ params }: { params: Promise<{ code: string }> }) {
  await requireUser();
  const { code } = await params;
  const request = getTestRequestByCode(code);
  if (!request?.trace_code) notFound();
  const url = `${appUrl()}/trace/${request.trace_code}`;
  const qr = await QRCode.toDataURL(url, { margin: 0, width: 256 });
  return (
    <div className="label-page">
      <div className="no-print">
        <p className="hint">Print on an 8mm thermal printer. In the print dialog set the paper width to 8mm and the margins to none. The large strip is a preview. The printed mark is the narrow one.</p>
        <div className="magnified">
          <Label qr={qr} code={request.trace_code} />
        </div>
        <p className="hint">{request.number} · {request.product_name || request.test_name}</p>
      </div>
      <div className="real-label"><Label qr={qr} code={request.trace_code} /></div>
    </div>
  );
}

function Label({ qr, code }: { qr: string; code: string }) {
  return (
    <>
      <img className="label-mark" src="/brand/logo.webp" alt="" />
      <img className="label-mark" src={qr} alt="" />
      <div className="label-code">{code}</div>
    </>
  );
}
