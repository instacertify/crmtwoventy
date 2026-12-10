import fs from "fs";
import { beforeEach, describe, expect, it } from "vitest";
import { resetDb } from "@/server/db";
import { appliedMigrations } from "@/server/db";
import {
  addQuoteLine,
  addRequirement,
  addSubmission,
  convertQuoteToProjects,
  createCustomer,
  createDocumentRequest,
  createLab,
  createLead,
  createOffer,
  createQuote,
  createService,
  createSource,
  createStandard,
  createTestRequest,
  createUser,
  decideQuote,
  deleteSubmission,
  ensureCurrencies,
  findSourceBySlug,
  freezeDocumentRequest,
  getQuote,
  getTestRequest,
  presentQuote,
  productPortal,
  quoteLines,
  saveRate,
  shareQuote,
  submissions,
  suggestLabs,
  advanceTestRequest,
} from "@/server/store";

function fresh() {
  resetDb();
  const file = process.env.DATABASE_PATH!;
  for (const suffix of ["", "-wal", "-shm"]) {
    const target = suffix ? `${file}${suffix}` : file;
    if (fs.existsSync(target)) fs.unlinkSync(target);
  }
}

describe("instacertify flow", () => {
  beforeEach(fresh);

  it("applies every feature migration", () => {
    fresh();
    const names = appliedMigrations().map((row) => row.id);
    expect(names).toHaveLength(10);
    expect(names[0]).toBe("001_identity.sql");
    expect(names.at(-1)).toBe("010_finance.sql");
  });

  it("runs a lead through approval, projects, a cheaper lab and a frozen file", () => {
    const adminId = createUser({
      name: "Aditi",
      email: "admin@instacertify.test",
      password: "Instacertify-Admin-1",
      role: "admin",
      canDownload: true,
    });
    ensureCurrencies();
    saveRate("USD", 84, "test");
    saveRate("EUR", 92, "test");
    const sourceId = createSource("Website", "website");
    const source = findSourceBySlug("website");
    expect(source?.id).toBe(sourceId);
    expect(() => createLead({
      source: source!,
      contactName: "Meera",
      phone: "9810011223",
      companyName: "Aurora",
      country: "India",
    })).toThrow(/city/i);
    const leadId = createLead({
      source: source!,
      contactName: "Meera",
      phone: "9810011223",
      companyName: "Aurora Electronics",
      country: "India",
      city: "Gurugram",
    });
    const customerId = createCustomer({
      companyName: "Aurora Electronics",
      contactName: "Meera",
      phone: "9810011223",
      country: "India",
      city: "Gurugram",
      leadId,
      actorId: adminId,
      actorLabel: "Aditi",
    });
    const serviceId = createService({ name: "BIS CRS", category: "certification" });
    const quoteId = createQuote({
      customerId,
      title: "BIS CRS",
      presentationCurrency: "USD",
      actorId: adminId,
      actorLabel: "Aditi",
    });
    addQuoteLine(quoteId, {
      feeType: "professional",
      serviceId,
      description: "Professional handling",
      standardCode: null,
      sac: "9983",
      quantity: 1,
      rate: 1000,
      currency: "USD",
      taxPercent: 18,
    });
    addQuoteLine(quoteId, {
      feeType: "testing",
      serviceId: null,
      description: "Safety test",
      standardCode: "IS 13252",
      sac: null,
      quantity: 1,
      rate: 100,
      currency: "EUR",
      taxPercent: 0,
    });
    const draft = getQuote(quoteId)!;
    expect(draft.inr_subtotal).toBeCloseTo(1000 * 84 + 100 * 92);
    const link = shareQuote(quoteId, adminId, "Aditi");
    expect(link).toContain("/q/");
    const shared = getQuote(quoteId)!;
    const view = presentQuote(shared, quoteLines(quoteId));
    expect(JSON.stringify(view)).not.toContain("supplier discount");
    decideQuote(shared.share_token!, "approved", "Go ahead");
    const projectIds = convertQuoteToProjects(quoteId, adminId, "Aditi");
    expect(projectIds.length).toBeGreaterThan(1);
    const standardId = createStandard({ code: "IS 13252 (Part 1)", name: "Safety", body: "BIS" });
    const dear = createLab({ name: "Dear Lab", country: "India", city: "Delhi" });
    const value = createLab({ name: "Value Lab", country: "India", city: "Pune" });
    createOffer({ labId: dear, standardId, testName: "Safety", purchasePrice: 30000, currency: "INR", tatDays: 10 });
    const cheapId = createOffer({ labId: value, standardId, testName: "Safety", purchasePrice: 22000, currency: "INR", tatDays: 12 });
    const ranked = suggestLabs(standardId, "Safety");
    expect(ranked[0].id).toBe(cheapId);
    expect(ranked[0].best).toBe(true);
    const requestId = createTestRequest({
      customerId,
      offerId: cheapId,
      soldPrice: 40000,
      soldCurrency: "INR",
      productName: "Speaker",
      actorId: adminId,
      actorLabel: "Aditi",
    });
    expect(JSON.stringify(productPortal(getTestRequest(requestId)!))).not.toMatch(/22000|40000/);
    expect(() => advanceTestRequest({
      requestId,
      to: "testing_started",
      role: "operations",
      actorId: adminId,
      actorLabel: "Aditi",
    })).toThrow(/one stage/i);
    advanceTestRequest({
      requestId,
      to: "sample_dispatched_by_customer",
      role: "operations",
      actorId: adminId,
      actorLabel: "Aditi",
    });
    addRequirement({ serviceId, name: "Circuit diagram", description: "PDF", required: true });
    const documentId = createDocumentRequest({
      customerId,
      serviceId,
      title: "BIS file",
      actorId: adminId,
      actorLabel: "Aditi",
    });
    addSubmission({
      requestId: documentId,
      label: "Circuit diagram",
      filePath: "missing.txt",
      originalName: "circuit.pdf",
      uploadedBy: "customer",
    });
    const submissionId = submissions(documentId)[0].id;
    deleteSubmission(submissionId, "Aditi");
    addSubmission({
      requestId: documentId,
      label: "Circuit diagram",
      filePath: "missing.txt",
      originalName: "circuit-v2.pdf",
      uploadedBy: "customer",
    });
    freezeDocumentRequest(documentId, adminId, "Aditi");
    expect(() => addSubmission({
      requestId: documentId,
      label: "Circuit diagram",
      filePath: "missing.txt",
      originalName: "again.pdf",
      uploadedBy: "customer",
    })).toThrow(/frozen/i);
  });
});
