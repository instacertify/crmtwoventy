import { assertCanDownload } from "@/features/auth/permissions";
import { getSessionUser } from "@/server/auth";
import { toCsv } from "@/server/format";
import { listCustomers, listLeads, listQuotes, listReceivables, listTestRequests } from "@/server/store";

export async function GET(_request: Request, context: { params: Promise<{ kind: string }> }) {
  const user = await getSessionUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  try {
    assertCanDownload(user);
  } catch (error) {
    return new Response(error instanceof Error ? error.message : "Download permission required", { status: 403 });
  }
  const { kind } = await context.params;
  const rows = rowsFor(kind);
  if (!rows) return new Response("Unknown export", { status: 404 });
  return new Response(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${kind}.csv"`,
    },
  });
}

function rowsFor(kind: string) {
  if (kind === "customers") {
    return listCustomers().map((row) => ({
      company: row.company_name,
      country: row.country,
      city: row.city,
      phone: row.phone,
      email: row.email,
      gstin: row.gstin,
    }));
  }
  if (kind === "leads") {
    return listLeads().map((row) => ({
      company: row.company_name,
      contact: row.contact_name,
      phone: row.phone,
      country: row.country,
      city: row.city,
      source: row.source_name,
      status: row.status,
    }));
  }
  if (kind === "quotations") {
    return listQuotes().map((row) => ({
      number: row.number,
      customer: row.company_name,
      status: row.status,
      currency: row.presentation_currency,
      inr_total: row.inr_total,
      zoho_status: row.zoho_status,
    }));
  }
  if (kind === "testing") {
    return listTestRequests().map((row) => ({
      number: row.number,
      customer: row.company_name,
      test: row.test_name,
      status: row.status,
      sold_inr: row.sold_inr,
      purchase_inr: row.purchase_inr,
      margin_inr: (row.sold_inr ?? 0) - (row.purchase_inr ?? 0),
    }));
  }
  if (kind === "receivables") {
    return listReceivables().map((row) => ({
      invoice: row.invoice_number,
      customer: row.company_name,
      status: row.status,
      amount_inr: row.amount_inr,
      balance_inr: row.balance_inr,
    }));
  }
  return null;
}
