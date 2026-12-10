import { feeLabel } from "@/features/money/convert";
import { stageLabel } from "@/features/testing/tracking";

type QuoteLine = {
  description: string;
  feeType: string;
  standardCode: string | null;
  sac: string | null;
  quantity: number;
  rate: number;
  currency: string;
  taxPercent: number;
  inrAmount: number;
  inrTax: number;
};

export function publicQuotation(input: {
  number: string;
  title: string;
  companyName: string;
  contactName: string | null;
  country: string;
  city: string | null;
  presentationCurrency: string;
  validUntil: string | null;
  intro: string;
  terms: string;
  bankDetails: string;
  status: string;
  decisionNote: string | null;
  inrSubtotal: number;
  inrTax: number;
  inrTotal: number;
  presentationTotal: number;
  rateNote: string;
  lines: QuoteLine[];
}) {
  return {
    number: input.number,
    title: input.title,
    companyName: input.companyName,
    contactName: input.contactName,
    country: input.country,
    city: input.city,
    presentationCurrency: input.presentationCurrency,
    validUntil: input.validUntil,
    intro: input.intro,
    terms: input.terms,
    bankDetails: input.bankDetails,
    status: input.status,
    decisionNote: input.decisionNote,
    inrSubtotal: input.inrSubtotal,
    inrTax: input.inrTax,
    inrTotal: input.inrTotal,
    presentationTotal: input.presentationTotal,
    rateNote: input.rateNote,
    lines: input.lines.map((line) => ({
      description: line.description,
      feeType: line.feeType,
      feeLabel: feeLabel(line.feeType),
      standardCode: line.standardCode,
      sac: line.sac,
      quantity: line.quantity,
      rate: line.rate,
      currency: line.currency,
      taxPercent: line.taxPercent,
      inrAmount: line.inrAmount,
      inrTax: line.inrTax,
    })),
  };
}

export function publicProductRequest(input: {
  number: string;
  testName: string;
  standardCode: string | null;
  productName: string | null;
  productModel: string | null;
  brand: string | null;
  manufacturer: string | null;
  countryOfOrigin: string | null;
  quantity: string | null;
  sampleNotes: string | null;
  status: string;
}) {
  return {
    number: input.number,
    testName: input.testName,
    standardCode: input.standardCode,
    productName: input.productName,
    productModel: input.productModel,
    brand: input.brand,
    manufacturer: input.manufacturer,
    countryOfOrigin: input.countryOfOrigin,
    quantity: input.quantity,
    sampleNotes: input.sampleNotes,
    statusLabel: stageLabel(input.status),
  };
}

export function publicTrace(input: {
  code: string;
  productName: string | null;
  testName: string;
  standardCode: string | null;
  status: string;
  events: { status: string; note: string | null; createdAt: string }[];
}) {
  return {
    code: input.code,
    productName: input.productName,
    testName: input.testName,
    standardCode: input.standardCode,
    statusLabel: stageLabel(input.status),
    events: input.events.map((event) => ({
      label: stageLabel(event.status),
      note: event.note,
      createdAt: event.createdAt,
    })),
  };
}

export function publicDocumentRequest(input: {
  number: string;
  title: string;
  companyName: string;
  status: string;
  items: { id: string; requirementId: string | null; label: string; description: string; required: boolean; fileName: string | null }[];
}) {
  return input;
}
