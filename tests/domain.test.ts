import { describe, expect, it } from "vitest";
import { assertCanDownload, canDownloadData } from "@/features/auth/permissions";
import { validateParty } from "@/features/leads/validate";
import { lineInr, presentationAmount, rateIsStale } from "@/features/money/convert";
import { publicProductRequest, publicQuotation } from "@/features/portal/public-view";
import { rankOffers } from "@/features/testing/suggest";
import { assertTransition } from "@/features/testing/tracking";
import { buildZohoProforma } from "@/features/zoho/pi";
import { assertCanDeleteSubmission, assertCanUpload } from "@/features/documents/freeze";
import { decryptSecret, encryptSecret } from "@/server/secrets";
import { readSession, signSession } from "@/server/session";

describe("lead capture rules", () => {
  it("requires a city for India", () => {
    const errors = validateParty({
      contactName: "Meera",
      phone: "9810011223",
      companyName: "Aurora",
      country: "India",
      city: "",
    });
    expect(errors.join(" ")).toMatch(/city/i);
    expect(validateParty({
      contactName: "Meera",
      phone: "9810011223",
      companyName: "Aurora",
      country: "Germany",
      city: "",
    })).toEqual([]);
  });
});

describe("money", () => {
  const rates = { INR: 1, USD: 84, EUR: 92 };

  it("converts a mixed-currency line into INR and back to the quotation currency", () => {
    const line = lineInr({ rate: 420, quantity: 1, taxPercent: 18, currency: "USD" }, rates);
    expect(line.base).toBeCloseTo(35280);
    expect(line.tax).toBeCloseTo(6350.4);
    expect(presentationAmount(line.base, "USD", rates)).toBeCloseTo(420);
  });

  it("treats a rate as stale after seven days", () => {
    expect(rateIsStale("2020-01-01", new Date("2020-01-08T00:00:00Z"))).toBe(true);
    expect(rateIsStale("2020-01-01", new Date("2020-01-03T00:00:00Z"))).toBe(false);
  });
});

describe("permissions and portals", () => {
  it("lets an admin download and stops operations until permission is granted", () => {
    expect(canDownloadData({ role: "admin", canDownload: false })).toBe(true);
    expect(() => assertCanDownload({ role: "operations", canDownload: false })).toThrow(/permission/i);
    expect(canDownloadData({ role: "operations", canDownload: true })).toBe(true);
  });

  it("keeps internal notes and purchase prices off customer views", () => {
    const quote = publicQuotation({
      number: "ICQ-2026-0001",
      title: "BIS CRS",
      companyName: "Aurora",
      contactName: "Meera",
      country: "India",
      city: "Gurugram",
      presentationCurrency: "INR",
      validUntil: "2026-12-31",
      intro: "Hello",
      terms: "Pay on approval",
      bankDetails: "Sample bank",
      status: "shared",
      decisionNote: null,
      inrSubtotal: 100,
      inrTax: 18,
      inrTotal: 118,
      presentationTotal: 118,
      rateNote: "Primary currency is INR.",
      lines: [],
    });
    expect(JSON.stringify(quote)).not.toContain("do not show this margin");
    const product = publicProductRequest({
      number: "TRF-2026-0001",
      testName: "Safety",
      standardCode: "IS 13252 (Part 1)",
      productName: "Speaker",
      productModel: "AM-210",
      brand: "Aurora",
      manufacturer: "Aurora",
      countryOfOrigin: "China",
      quantity: "2",
      sampleNotes: null,
      status: "trf_generated",
    });
    expect(JSON.stringify(product)).not.toMatch(/purchase|sold/i);
  });
});

describe("testing movement and Zoho mapping", () => {
  it("allows only the next stage", () => {
    expect(() => assertTransition("trf_generated", "testing_started", "operations")).toThrow(/one stage/i);
    expect(() => assertTransition("trf_generated", "sample_dispatched_by_customer", "operations")).not.toThrow();
  });

  it("suggests the lower INR price", () => {
    const ranked = rankOffers(
      [
        { id: "a", labId: "1", labName: "Dear", city: "A", country: "India", testName: "Safety", standardCode: "IS", purchasePrice: 30000, currency: "INR", tatDays: 10 },
        { id: "b", labId: "2", labName: "Value", city: "B", country: "India", testName: "Safety", standardCode: "IS", purchasePrice: 200, currency: "USD", tatDays: 20 },
      ],
      { INR: 1, USD: 84 },
    );
    expect(ranked[0].labName).toBe("Value");
    expect(ranked[0].best).toBe(true);
    expect(ranked[0].inr).toBeLessThan(ranked[1].inr);
  });

  it("maps the customer onto a single-currency proforma and leaves internal notes out", () => {
    const payload = buildZohoProforma({
      quoteNumber: "ICQ-2026-0001",
      title: "BIS",
      validUntil: "2026-12-31",
      presentationCurrency: "USD",
      issuedOn: "2026-12-10",
      terms: "Pay on approval",
      rates: { INR: 1, USD: 84, EUR: 92 },
      customer: {
        companyName: "Aurora Electronics",
        phone: "9810011223",
        email: "meera@aurora.example",
        billingAddress: "Gurugram",
        country: "India",
        city: "Gurugram",
        gstin: "06AAAAA0000A1Z5",
        zohoContactId: "ZOHO1",
      },
      lines: [
        { feeType: "testing", description: "Safety test", standardCode: "IS 13252", quantity: 1, rate: 100, currency: "EUR", taxPercent: 18, inrAmount: 9200 },
      ],
    });
    expect(payload.customer.company_name).toBe("Aurora Electronics");
    expect(payload.customer.gst_no).toBe("06AAAAA0000A1Z5");
    expect(payload.customer.zoho_contact_id).toBe("ZOHO1");
    expect(payload.estimate.currency_code).toBe("USD");
    expect(payload.estimate.line_items[0].rate).toBeCloseTo(9200 / 84, 1);
    expect(payload.estimate.line_items[0].description).toContain("originally EUR");
    expect(JSON.stringify(payload)).not.toContain("purchase price");
  });

  it("blocks uploads after a document set is frozen", () => {
    expect(() => assertCanUpload("frozen")).toThrow(/frozen/i);
    expect(() => assertCanDeleteSubmission("frozen")).toThrow(/frozen/i);
    expect(() => assertCanUpload("open")).not.toThrow();
  });
});

describe("secrets", () => {
  it("round-trips a customer credential and a session", () => {
    const cipher = encryptSecret("portal-password");
    expect(cipher).not.toContain("portal-password");
    expect(decryptSecret(cipher)).toBe("portal-password");
    const token = signSession("user-1", "test-secret");
    expect(readSession(token, "test-secret")).toBe("user-1");
    expect(readSession(token, "other-secret")).toBeNull();
  });
});
