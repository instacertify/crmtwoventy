import { lineInr, moneyRound, presentationAmount, type FeeType, type RateMap } from "@/features/money/convert";
import { publicQuotation } from "@/features/portal/public-view";
import { buildZohoProforma } from "@/features/zoho/pi";
import { all, get, run, transaction } from "@/server/db";
import { appUrl, zohoConfigured } from "@/server/env";
import { addDays, id, nowIso, todayKolkata } from "@/server/format";
import { newToken } from "@/server/secrets";
import { logActivity, nextSequence } from "./common";
import { getCustomer, setLeadStatus } from "./leads";
import { latestRateMap } from "./money";

export type TemplateRow = {
  id: string;
  name: string;
  category: string;
  intro: string;
  terms: string;
  bank_details: string;
  validity_days: number;
  default_tax_percent: number;
  active: number;
  updated_at: string;
};

export type LineRow = {
  id: string;
  quotation_id?: string;
  template_id?: string;
  sort_order: number;
  fee_type: FeeType;
  service_id: string | null;
  description: string;
  standard_code: string | null;
  sac: string | null;
  quantity: number;
  rate: number;
  currency: string;
  tax_percent: number;
  inr_amount?: number;
  inr_tax?: number;
};

export type QuoteRow = {
  id: string;
  number: string;
  customer_id: string;
  template_id: string | null;
  title: string;
  presentation_currency: string;
  status: "draft" | "shared" | "approved" | "rejected";
  valid_until: string | null;
  internal_notes: string | null;
  terms: string;
  intro: string;
  bank_details: string;
  share_token: string | null;
  shared_at: string | null;
  decided_at: string | null;
  decision_note: string | null;
  rate_snapshot: string;
  inr_subtotal: number;
  inr_tax: number;
  inr_total: number;
  zoho_pi_id: string | null;
  zoho_pi_number: string | null;
  zoho_status: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  company_name?: string;
};

function snapshot(): RateMap {
  const { rates } = latestRateMap();
  if (!rates.USD) throw new Error("Add this week's exchange rates before preparing a quotation.");
  return rates;
}

export function listTemplates() {
  return all<TemplateRow>("SELECT * FROM quotation_templates ORDER BY name");
}

export function getTemplate(templateId: string) {
  return get<TemplateRow>("SELECT * FROM quotation_templates WHERE id = ?", [templateId]);
}

export function templateLines(templateId: string) {
  return all<LineRow>("SELECT * FROM template_lines WHERE template_id = ? ORDER BY sort_order", [templateId]);
}

export function saveTemplate(input: {
  id?: string;
  name: string;
  category: string;
  intro: string;
  terms: string;
  bankDetails: string;
  validityDays: number;
  defaultTaxPercent: number;
}) {
  if (!input.name.trim()) throw new Error("Template name is required.");
  const now = nowIso();
  if (input.id) {
    run(
      `UPDATE quotation_templates
       SET name = ?, category = ?, intro = ?, terms = ?, bank_details = ?, validity_days = ?, default_tax_percent = ?, updated_at = ?
       WHERE id = ?`,
      [input.name.trim(), input.category, input.intro, input.terms, input.bankDetails, input.validityDays, input.defaultTaxPercent, now, input.id],
    );
    return input.id;
  }
  const templateId = id();
  run(
    `INSERT INTO quotation_templates (
      id, name, category, intro, terms, bank_details, validity_days, default_tax_percent, active, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    [templateId, input.name.trim(), input.category, input.intro, input.terms, input.bankDetails, input.validityDays, input.defaultTaxPercent, now],
  );
  return templateId;
}

export function addTemplateLine(templateId: string, line: LineInput) {
  const order = get<{ n: number }>("SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM template_lines WHERE template_id = ?", [templateId]);
  run(
    `INSERT INTO template_lines (
      id, template_id, sort_order, fee_type, service_id, description, standard_code, sac, quantity, rate, currency, tax_percent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id(), templateId, order?.n ?? 1, line.feeType, line.serviceId, line.description, line.standardCode, line.sac, line.quantity, line.rate, line.currency, line.taxPercent],
  );
}

export function deleteTemplateLine(lineId: string) {
  run("DELETE FROM template_lines WHERE id = ?", [lineId]);
}

export type LineInput = {
  feeType: FeeType;
  serviceId: string | null;
  description: string;
  standardCode: string | null;
  sac: string | null;
  quantity: number;
  rate: number;
  currency: string;
  taxPercent: number;
};

export function parseLine(input: LineInput): LineInput {
  if (!input.description.trim()) throw new Error("Line description is required.");
  if (!(input.quantity > 0)) throw new Error("Quantity must be greater than zero.");
  if (input.rate < 0) throw new Error("Rate cannot be negative.");
  if (input.taxPercent < 0) throw new Error("Tax cannot be negative.");
  return { ...input, description: input.description.trim() };
}

export function listQuotes() {
  return all<QuoteRow>(
    `SELECT quotations.*, customers.company_name
     FROM quotations JOIN customers ON customers.id = quotations.customer_id
     ORDER BY quotations.created_at DESC`,
  );
}

export function quotesForCustomer(customerId: string) {
  return all<QuoteRow>("SELECT * FROM quotations WHERE customer_id = ? ORDER BY created_at DESC", [customerId]);
}

export function getQuote(quoteId: string) {
  return get<QuoteRow>(
    `SELECT quotations.*, customers.company_name
     FROM quotations JOIN customers ON customers.id = quotations.customer_id
     WHERE quotations.id = ?`,
    [quoteId],
  );
}

export function getQuoteByToken(token: string) {
  return get<QuoteRow>(
    `SELECT quotations.*, customers.company_name
     FROM quotations JOIN customers ON customers.id = quotations.customer_id
     WHERE quotations.share_token = ?`,
    [token],
  );
}

export function quoteLines(quoteId: string) {
  return all<LineRow>("SELECT * FROM quotation_lines WHERE quotation_id = ? ORDER BY sort_order", [quoteId]);
}

function recompute(quoteId: string) {
  const quote = get<QuoteRow>("SELECT * FROM quotations WHERE id = ?", [quoteId]);
  if (!quote) throw new Error("Quotation not found.");
  const rates = JSON.parse(quote.rate_snapshot) as RateMap;
  const lines = quoteLines(quoteId);
  let subtotal = 0;
  let tax = 0;
  for (const line of lines) {
    const money = lineInr(
      { rate: line.rate, quantity: line.quantity, taxPercent: line.tax_percent, currency: line.currency },
      rates,
    );
    run("UPDATE quotation_lines SET inr_amount = ?, inr_tax = ? WHERE id = ?", [money.base, money.tax, line.id]);
    subtotal += money.base;
    tax += money.tax;
  }
  run("UPDATE quotations SET inr_subtotal = ?, inr_tax = ?, inr_total = ?, updated_at = ? WHERE id = ?", [
    moneyRound(subtotal),
    moneyRound(tax),
    moneyRound(subtotal + tax),
    nowIso(),
    quoteId,
  ]);
}

export function createQuote(input: {
  customerId: string;
  templateId?: string | null;
  title: string;
  presentationCurrency: string;
  actorId: string;
  actorLabel: string;
}) {
  const customer = getCustomer(input.customerId);
  if (!customer) throw new Error("Customer not found.");
  if (!input.title.trim()) throw new Error("Quotation title is required.");
  const rates = snapshot();
  const template = input.templateId ? getTemplate(input.templateId) : undefined;
  const quoteId = id();
  const number = nextSequence("quotation", "ICQ");
  const today = todayKolkata();
  const now = nowIso();
  transaction(() => {
    run(
      `INSERT INTO quotations (
        id, number, customer_id, template_id, title, presentation_currency, status, valid_until,
        internal_notes, terms, intro, bank_details, rate_snapshot, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'draft', ?, '', ?, ?, ?, ?, ?, ?, ?)`,
      [
        quoteId,
        number,
        customer.id,
        template?.id ?? null,
        input.title.trim(),
        input.presentationCurrency,
        addDays(today, template?.validity_days ?? 15),
        template?.terms ?? "",
        template?.intro ?? "",
        template?.bank_details ?? "",
        JSON.stringify(rates),
        input.actorId,
        now,
        now,
      ],
    );
    if (template) {
      templateLines(template.id).forEach((line, index) => {
        const money = lineInr(
          { rate: line.rate, quantity: line.quantity, taxPercent: line.tax_percent, currency: line.currency },
          rates,
        );
        run(
          `INSERT INTO quotation_lines (
            id, quotation_id, sort_order, fee_type, service_id, description, standard_code, sac,
            quantity, rate, currency, tax_percent, inr_amount, inr_tax
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id(),
            quoteId,
            index + 1,
            line.fee_type,
            line.service_id,
            line.description,
            line.standard_code,
            line.sac,
            line.quantity,
            line.rate,
            line.currency,
            line.tax_percent,
            money.base,
            money.tax,
          ],
        );
      });
    }
  });
  recompute(quoteId);
  if (customer.lead_id) setLeadStatus(customer.lead_id, "quoted");
  logActivity({
    customerId: customer.id,
    actorId: input.actorId,
    actorLabel: input.actorLabel,
    action: "quote.created",
    entityType: "quotation",
    entityId: quoteId,
    summary: `Drafted ${number} for ${customer.company_name}.`,
  });
  return quoteId;
}

export function updateQuoteText(quoteId: string, input: { title: string; intro: string; terms: string; bankDetails: string; internalNotes: string; presentationCurrency: string; validUntil: string }) {
  const quote = getQuote(quoteId);
  if (!quote) throw new Error("Quotation not found.");
  if (quote.status !== "draft") throw new Error("Only a draft quotation can be edited.");
  run(
    `UPDATE quotations
     SET title = ?, intro = ?, terms = ?, bank_details = ?, internal_notes = ?, presentation_currency = ?, valid_until = ?, updated_at = ?
     WHERE id = ?`,
    [input.title.trim(), input.intro, input.terms, input.bankDetails, input.internalNotes, input.presentationCurrency, input.validUntil || null, nowIso(), quoteId],
  );
}

export function addQuoteLine(quoteId: string, line: LineInput) {
  const quote = getQuote(quoteId);
  if (!quote || quote.status !== "draft") throw new Error("Only a draft quotation can be edited.");
  const clean = parseLine(line);
  const rates = JSON.parse(quote.rate_snapshot) as RateMap;
  const money = lineInr(clean, rates);
  const order = get<{ n: number }>("SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM quotation_lines WHERE quotation_id = ?", [quoteId]);
  run(
    `INSERT INTO quotation_lines (
      id, quotation_id, sort_order, fee_type, service_id, description, standard_code, sac,
      quantity, rate, currency, tax_percent, inr_amount, inr_tax
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id(), quoteId, order?.n ?? 1, clean.feeType, clean.serviceId, clean.description, clean.standardCode, clean.sac, clean.quantity, clean.rate, clean.currency, clean.taxPercent, money.base, money.tax],
  );
  recompute(quoteId);
}

export function deleteQuoteLine(quoteId: string, lineId: string) {
  const quote = getQuote(quoteId);
  if (!quote || quote.status !== "draft") throw new Error("Only a draft quotation can be edited.");
  run("DELETE FROM quotation_lines WHERE id = ? AND quotation_id = ?", [lineId, quoteId]);
  recompute(quoteId);
}

export function shareQuote(quoteId: string, actorId: string, actorLabel: string) {
  const quote = getQuote(quoteId);
  if (!quote) throw new Error("Quotation not found.");
  if (quote.status !== "draft") throw new Error("This quotation is already with the customer.");
  if (!quoteLines(quoteId).length) throw new Error("Add at least one line before sharing.");
  const token = quote.share_token ?? newToken();
  run("UPDATE quotations SET status = 'shared', share_token = ?, shared_at = ?, updated_at = ? WHERE id = ?", [token, nowIso(), nowIso(), quoteId]);
  logActivity({
    customerId: quote.customer_id,
    actorId,
    actorLabel,
    action: "quote.shared",
    entityType: "quotation",
    entityId: quoteId,
    summary: `Shared ${quote.number} with the customer.`,
  });
  return `${appUrl()}/q/${token}`;
}

export function decideQuote(token: string, decision: "approved" | "rejected", note: string) {
  const quote = getQuoteByToken(token);
  if (!quote) throw new Error("This quotation link is not valid.");
  if (quote.status !== "shared") throw new Error("This quotation is no longer waiting for a decision.");
  run("UPDATE quotations SET status = ?, decided_at = ?, decision_note = ?, updated_at = ? WHERE id = ?", [
    decision,
    nowIso(),
    note.trim() || null,
    nowIso(),
    quote.id,
  ]);
  const customer = getCustomer(quote.customer_id);
  if (decision === "approved" && customer?.lead_id) setLeadStatus(customer.lead_id, "won");
  logActivity({
    customerId: quote.customer_id,
    actorLabel: "Customer",
    action: decision === "approved" ? "quote.approved" : "quote.rejected",
    entityType: "quotation",
    entityId: quote.id,
    summary: decision === "approved" ? `${quote.number} was approved.` : `${quote.number} was not approved. ${note.trim()}`.trim(),
  });
}

export function reopenQuote(quoteId: string, actorId: string, actorLabel: string) {
  const quote = getQuote(quoteId);
  if (!quote || quote.status !== "rejected") throw new Error("Only a declined quotation can be reopened.");
  run("UPDATE quotations SET status = 'draft', decided_at = NULL, decision_note = NULL, updated_at = ? WHERE id = ?", [nowIso(), quoteId]);
  logActivity({
    customerId: quote.customer_id,
    actorId,
    actorLabel,
    action: "quote.reopened",
    entityType: "quotation",
    entityId: quoteId,
    summary: `Reopened ${quote.number} as a draft.`,
  });
}

export function quoteRates(quote: QuoteRow) {
  return JSON.parse(quote.rate_snapshot) as RateMap;
}

export function presentQuote(quote: QuoteRow, lines: LineRow[]) {
  const rates = quoteRates(quote);
  const customer = getCustomer(quote.customer_id);
  const contact = get<{ name: string }>("SELECT name FROM contacts WHERE customer_id = ? AND is_primary = 1", [quote.customer_id]);
  const presentationTotal = presentationAmount(quote.inr_total, quote.presentation_currency, rates);
  const usd = rates.USD;
  const rateNote =
    quote.presentation_currency === "INR"
      ? "Primary currency is INR."
      : `Primary books are INR. 1 ${quote.presentation_currency} = ₹${(rates[quote.presentation_currency] ?? 0).toFixed(2)} on this quotation. USD reference: 1 USD = ₹${usd?.toFixed(2) ?? "—"}.`;
  return publicQuotation({
    number: quote.number,
    title: quote.title,
    companyName: customer?.company_name ?? "",
    contactName: contact?.name ?? null,
    country: customer?.country ?? "",
    city: customer?.city ?? null,
    presentationCurrency: quote.presentation_currency,
    validUntil: quote.valid_until,
    intro: quote.intro,
    terms: quote.terms,
    bankDetails: quote.bank_details,
    status: quote.status,
    decisionNote: quote.decision_note,
    inrSubtotal: quote.inr_subtotal,
    inrTax: quote.inr_tax,
    inrTotal: quote.inr_total,
    presentationTotal,
    rateNote,
    lines: lines.map((line) => ({
      description: line.description,
      feeType: line.fee_type,
      standardCode: line.standard_code,
      sac: line.sac,
      quantity: line.quantity,
      rate: line.rate,
      currency: line.currency,
      taxPercent: line.tax_percent,
      inrAmount: line.inr_amount ?? 0,
      inrTax: line.inr_tax ?? 0,
    })),
  });
}

export function proformaPayload(quoteId: string) {
  const quote = getQuote(quoteId);
  if (!quote) throw new Error("Quotation not found.");
  const customer = getCustomer(quote.customer_id);
  if (!customer) throw new Error("Customer not found.");
  return buildZohoProforma({
    quoteNumber: quote.number,
    title: quote.title,
    validUntil: quote.valid_until,
    presentationCurrency: quote.presentation_currency,
    issuedOn: todayKolkata(),
    terms: quote.terms,
    rates: quoteRates(quote),
    customer: {
      companyName: customer.company_name,
      phone: customer.phone,
      email: customer.email,
      billingAddress: customer.billing_address,
      country: customer.country,
      city: customer.city,
      gstin: customer.gstin,
      zohoContactId: customer.zoho_contact_id,
    },
    lines: quoteLines(quoteId).map((line) => ({
      feeType: line.fee_type,
      description: line.description,
      standardCode: line.standard_code,
      quantity: line.quantity,
      rate: line.rate,
      currency: line.currency,
      taxPercent: line.tax_percent,
      inrAmount: line.inr_amount ?? 0,
    })),
  });
}

async function zohoAccessToken() {
  const accounts = process.env.ZOHO_ACCOUNTS_URL ?? "https://accounts.zoho.in";
  const body = new URLSearchParams({
    refresh_token: process.env.ZOHO_REFRESH_TOKEN ?? "",
    client_id: process.env.ZOHO_CLIENT_ID ?? "",
    client_secret: process.env.ZOHO_CLIENT_SECRET ?? "",
    grant_type: "refresh_token",
  });
  const response = await fetch(`${accounts}/oauth/v2/token`, { method: "POST", body });
  if (!response.ok) throw new Error(`Zoho token request failed with HTTP ${response.status}.`);
  const json = (await response.json()) as { access_token?: string };
  if (!json.access_token) throw new Error("Zoho did not return an access token.");
  return json.access_token;
}

export async function pushProforma(quoteId: string, actorId: string, actorLabel: string) {
  const quote = getQuote(quoteId);
  if (!quote) throw new Error("Quotation not found.");
  if (quote.status !== "approved") throw new Error("The customer must approve the quotation before a proforma is created.");
  const payload = proformaPayload(quoteId);
  const syncId = id();
  if (!zohoConfigured()) {
    run(
      `INSERT INTO zoho_sync (id, kind, local_id, payload, status, message, created_at) VALUES (?, 'proforma', ?, ?, 'pending', ?, ?)`,
      [syncId, quoteId, JSON.stringify(payload), "Zoho Books is not configured. The proforma payload is saved and waiting.", nowIso()],
    );
    run("UPDATE quotations SET zoho_status = 'pending', updated_at = ? WHERE id = ?", [nowIso(), quoteId]);
    logActivity({
      customerId: quote.customer_id,
      actorId,
      actorLabel,
      action: "zoho.pending",
      entityType: "quotation",
      entityId: quoteId,
      summary: `${quote.number} is ready for Zoho Books. Add the Zoho keys to push the proforma.`,
    });
    return { status: "pending" as const, payload };
  }
  try {
    const token = await zohoAccessToken();
    const api = process.env.ZOHO_API_BASE ?? "https://www.zohoapis.in/books/v3";
    const org = process.env.ZOHO_ORG_ID;
    let contactId = payload.customer.zoho_contact_id;
    if (!contactId) {
      const contactResponse = await fetch(`${api}/contacts?organization_id=${org}`, {
        method: "POST",
        headers: { Authorization: `Zoho-oauthtoken ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          contact_name: payload.customer.contact_name,
          company_name: payload.customer.company_name,
          phone: payload.customer.phone,
          email: payload.customer.email,
          gst_no: payload.customer.gst_no,
          billing_address: payload.customer.billing_address,
        }),
      });
      const contactJson = (await contactResponse.json()) as { contact?: { contact_id?: string }; message?: string };
      if (!contactResponse.ok || !contactJson.contact?.contact_id) {
        throw new Error(contactJson.message || "Zoho did not create the customer.");
      }
      contactId = contactJson.contact.contact_id;
      run("UPDATE customers SET zoho_contact_id = ? WHERE id = ?", [contactId, quote.customer_id]);
    }
    const estimateResponse = await fetch(`${api}/estimates?organization_id=${org}`, {
      method: "POST",
      headers: { Authorization: `Zoho-oauthtoken ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload.estimate, customer_id: contactId }),
    });
    const estimateJson = (await estimateResponse.json()) as { estimate?: { estimate_id?: string; estimate_number?: string }; message?: string };
    if (!estimateResponse.ok || !estimateJson.estimate?.estimate_id) {
      throw new Error(estimateJson.message || "Zoho did not create the proforma.");
    }
    run(
      `INSERT INTO zoho_sync (id, kind, local_id, payload, status, zoho_id, message, created_at) VALUES (?, 'proforma', ?, ?, 'synced', ?, ?, ?)`,
      [syncId, quoteId, JSON.stringify(payload), estimateJson.estimate.estimate_id, "Proforma created in Zoho Books.", nowIso()],
    );
    run("UPDATE quotations SET zoho_pi_id = ?, zoho_pi_number = ?, zoho_status = 'synced', updated_at = ? WHERE id = ?", [
      estimateJson.estimate.estimate_id,
      estimateJson.estimate.estimate_number ?? quote.number,
      nowIso(),
      quoteId,
    ]);
    logActivity({
      customerId: quote.customer_id,
      actorId,
      actorLabel,
      action: "zoho.synced",
      entityType: "quotation",
      entityId: quoteId,
      summary: `Pushed ${quote.number} to Zoho Books as a proforma.`,
    });
    return { status: "synced" as const, payload };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Zoho push failed.";
    run(
      `INSERT INTO zoho_sync (id, kind, local_id, payload, status, message, created_at) VALUES (?, 'proforma', ?, ?, 'failed', ?, ?)`,
      [syncId, quoteId, JSON.stringify(payload), message, nowIso()],
    );
    run("UPDATE quotations SET zoho_status = 'failed', updated_at = ? WHERE id = ?", [nowIso(), quoteId]);
    throw new Error(message);
  }
}
