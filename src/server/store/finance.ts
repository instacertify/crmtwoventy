import { all, get, run } from "@/server/db";
import { id, nowIso, todayKolkata } from "@/server/format";
import { logActivity, nextSequence } from "./common";
import { getQuote } from "./quotes";
import { testingMargin } from "./testing";

export type ReceivableRow = {
  id: string;
  customer_id: string | null;
  quotation_id: string | null;
  invoice_number: string | null;
  currency: string;
  amount_inr: number;
  balance_inr: number;
  status: "proforma" | "open" | "partial" | "paid";
  zoho_invoice_id: string | null;
  issued_on: string | null;
  created_at: string;
  company_name?: string | null;
};

export function listReceivables() {
  return all<ReceivableRow>(
    `SELECT receivables.*, customers.company_name
     FROM receivables LEFT JOIN customers ON customers.id = receivables.customer_id
     ORDER BY receivables.created_at DESC`,
  );
}

export function receivablesForCustomer(customerId: string) {
  return all<ReceivableRow>("SELECT * FROM receivables WHERE customer_id = ? ORDER BY created_at DESC", [customerId]);
}

export function raiseInvoice(quoteId: string, actorId: string, actorLabel: string) {
  const quote = getQuote(quoteId);
  if (!quote) throw new Error("Quotation not found.");
  if (quote.status !== "approved") throw new Error("Raise an invoice only after the quotation is approved.");
  const existing = get<ReceivableRow>("SELECT * FROM receivables WHERE quotation_id = ? AND status != 'proforma'", [quoteId]);
  if (existing) return existing.id;
  const receivableId = id();
  const number = nextSequence("invoice", "INV");
  run(
    `INSERT INTO receivables (
      id, customer_id, quotation_id, invoice_number, currency, amount_inr, balance_inr, status, issued_on, created_at
    ) VALUES (?, ?, ?, ?, 'INR', ?, ?, 'open', ?, ?)`,
    [receivableId, quote.customer_id, quoteId, number, quote.inr_total, quote.inr_total, todayKolkata(), nowIso()],
  );
  logActivity({
    customerId: quote.customer_id,
    actorId,
    actorLabel,
    action: "invoice.raised",
    entityType: "receivable",
    entityId: receivableId,
    summary: `Raised ${number} for ${quote.number}.`,
  });
  return receivableId;
}

export function recordPayment(receivableId: string, amountInr: number, actorId: string, actorLabel: string) {
  const row = get<ReceivableRow>("SELECT * FROM receivables WHERE id = ?", [receivableId]);
  if (!row) throw new Error("Receivable not found.");
  if (!(amountInr > 0)) throw new Error("Enter the amount collected.");
  if (amountInr - row.balance_inr > 0.009) throw new Error("That is more than the open balance.");
  const balance = Number((row.balance_inr - amountInr).toFixed(2));
  const status = balance <= 0.009 ? "paid" : "partial";
  run("UPDATE receivables SET balance_inr = ?, status = ? WHERE id = ?", [balance, status, receivableId]);
  logActivity({
    customerId: row.customer_id,
    actorId,
    actorLabel,
    action: "payment.recorded",
    entityType: "receivable",
    entityId: receivableId,
    summary: `Recorded a collection of ₹${amountInr.toFixed(2)} against ${row.invoice_number}.`,
  });
}

export function listZohoSync() {
  return all<{ id: string; kind: string; local_id: string; status: string; zoho_id: string | null; message: string | null; created_at: string }>(
    "SELECT id, kind, local_id, status, zoho_id, message, created_at FROM zoho_sync ORDER BY created_at DESC LIMIT 30",
  );
}

export function salesSummary() {
  const approved = get<{ total: number; n: number }>(
    "SELECT COALESCE(SUM(inr_total), 0) AS total, COUNT(*) AS n FROM quotations WHERE status = 'approved'",
  );
  const open = get<{ total: number }>(
    "SELECT COALESCE(SUM(balance_inr), 0) AS total FROM receivables WHERE status IN ('open', 'partial')",
  );
  const pipeline = get<{ total: number }>("SELECT COALESCE(SUM(inr_total), 0) AS total FROM quotations WHERE status = 'shared'");
  return {
    approvedInr: approved?.total ?? 0,
    approvedCount: approved?.n ?? 0,
    receivablesInr: open?.total ?? 0,
    pipelineInr: pipeline?.total ?? 0,
    testingMarginInr: testingMargin(),
  };
}

export async function testInstacertifyConnection() {
  const base = process.env.INSTACERTIFY_API_BASE_URL;
  if (!base) return { ok: false, message: "Set INSTACERTIFY_API_BASE_URL. No call was made." };
  try {
    const response = await fetch(base, { method: "GET" });
    return { ok: response.ok, message: `${base} responded HTTP ${response.status}.` };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not reach Instacertify." };
  }
}
