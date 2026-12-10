import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { stageLabel } from "@/features/testing/tracking";
import { inr } from "@/server/format";
import { listTestRequests } from "@/server/store";

export default function RequestsPage() {
  const requests = listTestRequests();
  return (
    <>
      <PageHeader title="Test requests" lede="Each request is a TRF. The sample moves one stage at a time, from generation through the uploaded report.">
        <Link className="btn" href="/testing/requests/new">New test request</Link>
      </PageHeader>
      <article className="card">
        <table>
          <thead><tr><th>TRF</th><th>Customer</th><th>Test</th><th>Where</th><th>Margin</th></tr></thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td><Link href={`/testing/requests/${request.id}`}>{request.number}</Link></td>
                <td>{request.company_name}</td>
                <td>{request.test_name}<div className="muted">{request.standard_code}</div></td>
                <td>{stageLabel(request.status)}</td>
                <td className="num">{inr((request.sold_inr ?? 0) - (request.purchase_inr ?? 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </>
  );
}
