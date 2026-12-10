"use server";

import type { FeeType } from "@/features/money/convert";
import { act, done, field, numberField, optional, staff } from "@/server/form";
import {
  addQuoteLine,
  addTemplateLine,
  createQuote,
  deleteQuoteLine,
  deleteTemplateLine,
  pushProforma,
  reopenQuote,
  saveTemplate,
  shareQuote,
  updateQuoteText,
} from "@/server/store";

export async function saveTemplateAction(form: FormData) {
  const existing = field(form, "id");
  const back = existing ? `/library/${existing}` : "/library";
  await act(back, async () => {
    await staff();
    const templateId = saveTemplate({
      id: existing || undefined,
      name: field(form, "name"),
      category: field(form, "category") || "certification",
      intro: String(form.get("intro") ?? ""),
      terms: String(form.get("terms") ?? ""),
      bankDetails: String(form.get("bankDetails") ?? ""),
      validityDays: numberField(form, "validityDays"),
      defaultTaxPercent: numberField(form, "defaultTaxPercent"),
    });
    done(`/library/${templateId}`, "Quotation format saved.");
  });
}

export async function addTemplateLineAction(form: FormData) {
  const templateId = field(form, "templateId");
  await act(`/library/${templateId}`, async () => {
    await staff();
    addTemplateLine(templateId, readLine(form));
    done(`/library/${templateId}`, "Preset line added.");
  });
}

export async function deleteTemplateLineAction(form: FormData) {
  const templateId = field(form, "templateId");
  await act(`/library/${templateId}`, async () => {
    await staff();
    deleteTemplateLine(field(form, "lineId"));
    done(`/library/${templateId}`, "Preset line removed.");
  });
}

export async function createQuoteAction(form: FormData) {
  await act("/quotations/new", async () => {
    const user = await staff();
    const quoteId = createQuote({
      customerId: field(form, "customerId"),
      templateId: optional(form, "templateId"),
      title: field(form, "title"),
      presentationCurrency: field(form, "currency") || "INR",
      actorId: user.id,
      actorLabel: user.name,
    });
    done(`/quotations/${quoteId}`, "Draft quotation created.");
  });
}

export async function saveQuoteAction(form: FormData) {
  const quoteId = field(form, "quoteId");
  await act(`/quotations/${quoteId}`, async () => {
    await staff();
    updateQuoteText(quoteId, {
      title: field(form, "title"),
      intro: String(form.get("intro") ?? ""),
      terms: String(form.get("terms") ?? ""),
      bankDetails: String(form.get("bankDetails") ?? ""),
      internalNotes: String(form.get("internalNotes") ?? ""),
      presentationCurrency: field(form, "currency") || "INR",
      validUntil: field(form, "validUntil"),
    });
    done(`/quotations/${quoteId}`, "Quotation saved.");
  });
}

export async function addQuoteLineAction(form: FormData) {
  const quoteId = field(form, "quoteId");
  await act(`/quotations/${quoteId}`, async () => {
    await staff();
    addQuoteLine(quoteId, readLine(form));
    done(`/quotations/${quoteId}`, "Line added.");
  });
}

export async function deleteQuoteLineAction(form: FormData) {
  const quoteId = field(form, "quoteId");
  await act(`/quotations/${quoteId}`, async () => {
    await staff();
    deleteQuoteLine(quoteId, field(form, "lineId"));
    done(`/quotations/${quoteId}`, "Line removed.");
  });
}

export async function shareQuoteAction(form: FormData) {
  const quoteId = field(form, "quoteId");
  await act(`/quotations/${quoteId}`, async () => {
    const user = await staff();
    const link = shareQuote(quoteId, user.id, user.name);
    done(`/quotations/${quoteId}?link=${encodeURIComponent(link)}`, "Share link is ready.");
  });
}

export async function reopenQuoteAction(form: FormData) {
  const quoteId = field(form, "quoteId");
  await act(`/quotations/${quoteId}`, async () => {
    const user = await staff();
    reopenQuote(quoteId, user.id, user.name);
    done(`/quotations/${quoteId}`, "Quotation reopened as a draft.");
  });
}

export async function pushProformaAction(form: FormData) {
  const quoteId = field(form, "quoteId");
  await act(`/quotations/${quoteId}`, async () => {
    const user = await staff();
    const result = await pushProforma(quoteId, user.id, user.name);
    done(
      `/quotations/${quoteId}`,
      result.status === "synced" ? "Proforma created in Zoho Books." : "Proforma payload saved. Connect Zoho Books to push it.",
    );
  });
}

export async function decideQuoteAction(form: FormData) {
  const token = field(form, "token");
  await act(`/q/${token}`, async () => {
    const decision = field(form, "decision") === "approved" ? "approved" : "rejected";
    const { decideQuote } = await import("@/server/store");
    decideQuote(token, decision, field(form, "note"));
    done(`/q/${token}`, decision === "approved" ? "Thank you. The quotation is approved." : "Your decision has been recorded.");
  });
}

function readLine(form: FormData) {
  return {
    feeType: (field(form, "feeType") || "professional") as FeeType,
    serviceId: optional(form, "serviceId"),
    description: field(form, "description"),
    standardCode: optional(form, "standardCode"),
    sac: optional(form, "sac"),
    quantity: numberField(form, "quantity"),
    rate: numberField(form, "rate"),
    currency: field(form, "currency") || "INR",
    taxPercent: numberField(form, "taxPercent"),
  };
}
