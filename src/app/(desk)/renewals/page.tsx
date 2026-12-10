import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { formatDay, todayKolkata } from "@/server/format";
import { listRenewals } from "@/server/store";

export default function RenewalsPage() {
  const items = listRenewals(120);
  const today = todayKolkata();
  return (
    <>
      <PageHeader title="Renewals" lede="Dates come from the customer drive. A credential or certificate can remind the team before it lapses." />
      <article className="card">
        <table>
          <thead><tr><th>When</th><th>Customer</th><th>Item</th><th></th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className="num">{formatDay(item.renewal_on)}</td>
                <td><Link href={`/customers/${item.customer_id}`}>{item.company_name}</Link></td>
                <td>{item.name}</td>
                <td>{item.renewal_on && item.renewal_on < today ? <span className="pill bad">Overdue</span> : <span className="pill warn">Upcoming</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 ? <p className="muted">No renewal dates in the next 120 days.</p> : null}
      </article>
    </>
  );
}
