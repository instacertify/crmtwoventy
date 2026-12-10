import { inrPerUnit, moneyRound, type RateMap } from "@/features/money/convert";
import { publicProductRequest, publicTrace } from "@/features/portal/public-view";
import { rankOffers } from "@/features/testing/suggest";
import { assertTransition, nextStage, type TrackingStage } from "@/features/testing/tracking";
import { all, get, run } from "@/server/db";
import { id, nowIso } from "@/server/format";
import { newToken, newTraceCode } from "@/server/secrets";
import { logActivity, nextSequence } from "./common";
import { latestRateMap } from "./money";

export type StandardRow = { id: string; code: string; name: string; body: string };
export type LabRow = { id: string; name: string; country: string; city: string | null; contact: string | null; active: number };
export type OfferRow = {
  id: string;
  lab_id: string;
  standard_id: string;
  test_name: string;
  purchase_price: number;
  currency: string;
  tat_days: number;
  active: number;
  lab_name?: string;
  lab_country?: string;
  lab_city?: string | null;
  standard_code?: string;
};

export function listStandards() {
  return all<StandardRow>("SELECT * FROM standards ORDER BY code");
}

export function createStandard(input: { code: string; name: string; body: string }) {
  if (!input.code.trim() || !input.name.trim()) throw new Error("Standard code and name are required.");
  if (get("SELECT id FROM standards WHERE code = ?", [input.code.trim()])) throw new Error("That standard is already in the library.");
  const standardId = id();
  run("INSERT INTO standards (id, code, name, body) VALUES (?, ?, ?, ?)", [standardId, input.code.trim(), input.name.trim(), input.body.trim()]);
  return standardId;
}

export function listLabs() {
  return all<LabRow>("SELECT * FROM labs ORDER BY name");
}

export function createLab(input: { name: string; country: string; city?: string; contact?: string }) {
  if (!input.name.trim() || !input.country.trim()) throw new Error("Lab name and country are required.");
  const labId = id();
  run("INSERT INTO labs (id, name, country, city, contact, active) VALUES (?, ?, ?, ?, ?, 1)", [
    labId,
    input.name.trim(),
    input.country.trim(),
    input.city?.trim() || null,
    input.contact?.trim() || null,
  ]);
  return labId;
}

export function listOffers() {
  return all<OfferRow>(
    `SELECT lab_offers.*, labs.name AS lab_name, labs.country AS lab_country, labs.city AS lab_city, standards.code AS standard_code
     FROM lab_offers
     JOIN labs ON labs.id = lab_offers.lab_id
     JOIN standards ON standards.id = lab_offers.standard_id
     WHERE lab_offers.active = 1 AND labs.active = 1
     ORDER BY standards.code, lab_offers.test_name, labs.name`,
  );
}

export function createOffer(input: { labId: string; standardId: string; testName: string; purchasePrice: number; currency: string; tatDays: number }) {
  if (!input.testName.trim()) throw new Error("Test name is required.");
  if (!(input.purchasePrice >= 0)) throw new Error("Purchase price cannot be negative.");
  const offerId = id();
  run(
    `INSERT INTO lab_offers (id, lab_id, standard_id, test_name, purchase_price, currency, tat_days, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    [offerId, input.labId, input.standardId, input.testName.trim(), input.purchasePrice, input.currency, input.tatDays],
  );
  return offerId;
}

export function suggestLabs(standardId: string, testName: string) {
  const offers = listOffers().filter((offer) => offer.standard_id === standardId && offer.test_name === testName);
  const { rates } = latestRateMap();
  return rankOffers(
    offers.map((offer) => ({
      id: offer.id,
      labId: offer.lab_id,
      labName: offer.lab_name ?? "",
      city: offer.lab_city ?? null,
      country: offer.lab_country ?? "",
      testName: offer.test_name,
      standardCode: offer.standard_code ?? "",
      purchasePrice: offer.purchase_price,
      currency: offer.currency,
      tatDays: offer.tat_days,
    })),
    rates,
  );
}

export type TestRequestRow = {
  id: string;
  number: string;
  customer_id: string;
  project_id: string | null;
  lab_id: string | null;
  offer_id: string | null;
  standard_id: string | null;
  test_name: string;
  product_name: string | null;
  product_model: string | null;
  brand: string | null;
  manufacturer: string | null;
  country_of_origin: string | null;
  quantity: string | null;
  sample_notes: string | null;
  sold_price: number | null;
  sold_currency: string | null;
  purchase_price: number | null;
  purchase_currency: string | null;
  sold_inr: number | null;
  purchase_inr: number | null;
  rate_snapshot: string;
  status: string;
  share_token: string | null;
  trace_code: string | null;
  created_at: string;
  company_name?: string;
  lab_name?: string;
  standard_code?: string;
};

function requestSelect() {
  return `SELECT test_requests.*, customers.company_name, labs.name AS lab_name, standards.code AS standard_code
          FROM test_requests
          JOIN customers ON customers.id = test_requests.customer_id
          LEFT JOIN labs ON labs.id = test_requests.lab_id
          LEFT JOIN standards ON standards.id = test_requests.standard_id`;
}

export function listTestRequests() {
  return all<TestRequestRow>(`${requestSelect()} ORDER BY test_requests.created_at DESC`);
}

export function testRequestsForCustomer(customerId: string) {
  return all<TestRequestRow>(`${requestSelect()} WHERE test_requests.customer_id = ? ORDER BY test_requests.created_at DESC`, [customerId]);
}

export function getTestRequest(requestId: string) {
  return get<TestRequestRow>(`${requestSelect()} WHERE test_requests.id = ?`, [requestId]);
}

export function getTestRequestByToken(token: string) {
  return get<TestRequestRow>(`${requestSelect()} WHERE test_requests.share_token = ?`, [token]);
}

export function getTestRequestByCode(code: string) {
  return get<TestRequestRow>(`${requestSelect()} WHERE test_requests.trace_code = ?`, [code]);
}

export function createTestRequest(input: {
  customerId: string;
  projectId?: string | null;
  offerId: string;
  soldPrice: number;
  soldCurrency: string;
  productName?: string | null;
  productModel?: string | null;
  brand?: string | null;
  manufacturer?: string | null;
  countryOfOrigin?: string | null;
  quantity?: string | null;
  sampleNotes?: string | null;
  actorId: string;
  actorLabel: string;
}) {
  const offer = get<OfferRow>(
    `SELECT lab_offers.*, labs.name AS lab_name, standards.code AS standard_code
     FROM lab_offers JOIN labs ON labs.id = lab_offers.lab_id JOIN standards ON standards.id = lab_offers.standard_id
     WHERE lab_offers.id = ?`,
    [input.offerId],
  );
  if (!offer) throw new Error("Choose a lab offer.");
  if (!(input.soldPrice >= 0)) throw new Error("Sold price cannot be negative.");
  const { rates } = latestRateMap();
  const soldInr = moneyRound(input.soldPrice * inrPerUnit(input.soldCurrency, rates));
  const purchaseInr = moneyRound(offer.purchase_price * inrPerUnit(offer.currency, rates));
  const requestId = id();
  const number = nextSequence("trf", "TRF");
  const token = newToken();
  let trace = newTraceCode();
  while (get("SELECT id FROM test_requests WHERE trace_code = ?", [trace])) trace = newTraceCode();
  const created = nowIso();
  run(
    `INSERT INTO test_requests (
      id, number, customer_id, project_id, lab_id, offer_id, standard_id, test_name,
      product_name, product_model, brand, manufacturer, country_of_origin, quantity, sample_notes,
      sold_price, sold_currency, purchase_price, purchase_currency, sold_inr, purchase_inr,
      rate_snapshot, status, share_token, trace_code, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'trf_generated', ?, ?, ?)`,
    [
      requestId,
      number,
      input.customerId,
      input.projectId ?? null,
      offer.lab_id,
      offer.id,
      offer.standard_id,
      offer.test_name,
      input.productName?.trim() || null,
      input.productModel?.trim() || null,
      input.brand?.trim() || null,
      input.manufacturer?.trim() || null,
      input.countryOfOrigin?.trim() || null,
      input.quantity?.trim() || null,
      input.sampleNotes?.trim() || null,
      input.soldPrice,
      input.soldCurrency,
      offer.purchase_price,
      offer.currency,
      soldInr,
      purchaseInr,
      JSON.stringify(rates),
      token,
      trace,
      created,
    ],
  );
  run("INSERT INTO tracking_events (id, test_request_id, status, note, actor_label, created_at) VALUES (?, ?, 'trf_generated', ?, ?, ?)", [
    id(),
    requestId,
    "Test request created.",
    input.actorLabel,
    created,
  ]);
  logActivity({
    customerId: input.customerId,
    actorId: input.actorId,
    actorLabel: input.actorLabel,
    action: "trf.created",
    entityType: "test_request",
    entityId: requestId,
    summary: `${number} allocated to ${offer.lab_name} for ${offer.test_name}.`,
  });
  return requestId;
}

export function updateProductInfo(
  requestId: string,
  input: {
    productName?: string | null;
    productModel?: string | null;
    brand?: string | null;
    manufacturer?: string | null;
    countryOfOrigin?: string | null;
    quantity?: string | null;
    sampleNotes?: string | null;
  },
  actorLabel: string,
) {
  const request = getTestRequest(requestId);
  if (!request) throw new Error("Test request not found.");
  run(
    `UPDATE test_requests
     SET product_name = ?, product_model = ?, brand = ?, manufacturer = ?, country_of_origin = ?, quantity = ?, sample_notes = ?
     WHERE id = ?`,
    [
      input.productName?.trim() || null,
      input.productModel?.trim() || null,
      input.brand?.trim() || null,
      input.manufacturer?.trim() || null,
      input.countryOfOrigin?.trim() || null,
      input.quantity?.trim() || null,
      input.sampleNotes?.trim() || null,
      requestId,
    ],
  );
  logActivity({
    customerId: request.customer_id,
    actorLabel,
    action: "trf.product",
    entityType: "test_request",
    entityId: requestId,
    summary: `${actorLabel} updated product details on ${request.number}.`,
  });
}

export function trackingEvents(requestId: string) {
  return all<{ id: string; status: string; note: string | null; actor_label: string; created_at: string }>(
    "SELECT * FROM tracking_events WHERE test_request_id = ? ORDER BY created_at",
    [requestId],
  );
}

export function advanceTestRequest(input: {
  requestId: string;
  to: TrackingStage;
  note?: string;
  role: "admin" | "operations";
  actorId: string;
  actorLabel: string;
  reportNumber?: string;
  reportFile?: string | null;
}) {
  const request = getTestRequest(input.requestId);
  if (!request) throw new Error("Test request not found.");
  assertTransition(request.status, input.to, input.role);
  if (input.to === "report_uploaded" && !input.reportNumber?.trim()) {
    throw new Error("Enter the report number before marking the report uploaded.");
  }
  const at = nowIso();
  run("UPDATE test_requests SET status = ? WHERE id = ?", [input.to, request.id]);
  run("INSERT INTO tracking_events (id, test_request_id, status, note, actor_label, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    id(),
    request.id,
    input.to,
    input.note?.trim() || null,
    input.actorLabel,
    at,
  ]);
  if (input.to === "report_uploaded") {
    run("INSERT INTO reports (id, test_request_id, customer_id, report_number, file_path, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
      id(),
      request.id,
      request.customer_id,
      input.reportNumber!.trim(),
      input.reportFile ?? null,
      at,
    ]);
  }
  logActivity({
    customerId: request.customer_id,
    actorId: input.actorId,
    actorLabel: input.actorLabel,
    action: "trf.moved",
    entityType: "test_request",
    entityId: request.id,
    summary: `${request.number} moved to ${input.to.replaceAll("_", " ")}.`,
  });
}

export function reportsForCustomer(customerId: string) {
  return all<{ id: string; report_number: string; file_path: string | null; created_at: string; trf_number: string; test_name: string }>(
    `SELECT reports.id, reports.report_number, reports.file_path, reports.created_at, test_requests.number AS trf_number, test_requests.test_name
     FROM reports JOIN test_requests ON test_requests.id = reports.test_request_id
     WHERE reports.customer_id = ? ORDER BY reports.created_at DESC`,
    [customerId],
  );
}

export function getReport(reportId: string) {
  return get<{ id: string; file_path: string | null; customer_id: string; report_number: string }>("SELECT * FROM reports WHERE id = ?", [reportId]);
}

export function productPortal(request: TestRequestRow) {
  return publicProductRequest({
    number: request.number,
    testName: request.test_name,
    standardCode: request.standard_code ?? null,
    productName: request.product_name,
    productModel: request.product_model,
    brand: request.brand,
    manufacturer: request.manufacturer,
    countryOfOrigin: request.country_of_origin,
    quantity: request.quantity,
    sampleNotes: request.sample_notes,
    status: request.status,
  });
}

export function tracePortal(request: TestRequestRow) {
  return publicTrace({
    code: request.trace_code ?? "",
    productName: request.product_name,
    testName: request.test_name,
    standardCode: request.standard_code ?? null,
    status: request.status,
    events: trackingEvents(request.id).map((event) => ({
      status: event.status,
      note: event.note,
      createdAt: event.created_at,
    })),
  });
}

export function upcomingStage(status: string) {
  return nextStage(status);
}

export function testingMargin() {
  const rows = all<{ sold_inr: number | null; purchase_inr: number | null }>("SELECT sold_inr, purchase_inr FROM test_requests");
  return rows.reduce((sum, row) => sum + ((row.sold_inr ?? 0) - (row.purchase_inr ?? 0)), 0);
}

export function ratesOnRequest(request: TestRequestRow): RateMap {
  return JSON.parse(request.rate_snapshot) as RateMap;
}
