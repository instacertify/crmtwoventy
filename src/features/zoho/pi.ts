import { presentationAmount, type RateMap } from "@/features/money/convert";

export type ProformaLine = {
  feeType: string;
  description: string;
  standardCode: string | null;
  quantity: number;
  rate: number;
  currency: string;
  taxPercent: number;
  inrAmount: number;
};

export function buildZohoProforma(input: {
  quoteNumber: string;
  title: string;
  validUntil: string | null;
  presentationCurrency: string;
  issuedOn: string;
  terms: string;
  rates: RateMap;
  customer: {
    companyName: string;
    phone: string | null;
    email: string | null;
    billingAddress: string | null;
    country: string;
    city: string | null;
    gstin: string | null;
    zohoContactId: string | null;
  };
  lines: ProformaLine[];
}) {
  return {
    customer: {
      contact_name: input.customer.companyName,
      company_name: input.customer.companyName,
      phone: input.customer.phone ?? "",
      email: input.customer.email ?? "",
      gst_no: input.customer.gstin ?? "",
      zoho_contact_id: input.customer.zohoContactId,
      billing_address: {
        address: input.customer.billingAddress ?? "",
        city: input.customer.city ?? "",
        country: input.customer.country,
      },
    },
    estimate: {
      reference_number: input.quoteNumber,
      estimate_number: input.quoteNumber,
      date: input.issuedOn,
      expiry_date: input.validUntil,
      currency_code: input.presentationCurrency,
      notes: input.terms,
      line_items: input.lines.map((line) => {
        const presentation = presentationAmount(line.inrAmount, input.presentationCurrency, input.rates);
        const original =
          line.currency === input.presentationCurrency
            ? line.description
            : `${line.description} (originally ${line.currency} ${line.rate} × ${line.quantity})`;
        return {
          name: line.feeType,
          description: line.standardCode ? `${original} — ${line.standardCode}` : original,
          rate: Number(presentation.toFixed(2)),
          quantity: 1,
          tax_percentage: line.taxPercent,
        };
      }),
    },
  };
}
