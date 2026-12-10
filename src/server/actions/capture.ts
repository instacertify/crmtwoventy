"use server";

import { assertAdmin } from "@/features/auth/permissions";
import { setFlash } from "@/server/auth";
import { act, done, field, numberField, optional, staff } from "@/server/form";
import {
  addCustomerNote,
  createApiKey,
  createCustomer,
  createLead,
  createService,
  createSource,
  findServiceByCode,
  findSourceBySlug,
  setLeadStatus,
  updateCustomer,
} from "@/server/store";

export async function addSource(form: FormData) {
  await act("/sources", async () => {
    await staff();
    createSource(field(form, "name"), field(form, "kind") || "custom");
    done("/sources", "Source added.");
  });
}

export async function addService(form: FormData) {
  await act("/sources", async () => {
    await staff();
    const category = field(form, "category") as "consulting" | "testing" | "certification" | "registration";
    createService({ name: field(form, "name"), category, description: field(form, "description") });
    done("/sources", "Service added.");
  });
}

export async function addApiKey(form: FormData) {
  await act("/integrations", async () => {
    const user = await staff();
    assertAdmin(user);
    const raw = createApiKey(field(form, "name"), field(form, "sourceId"));
    await setFlash("new_api_key", raw);
    done("/integrations", "API key created. Copy it now. It will not be shown again.");
  });
}

export async function saveLead(form: FormData) {
  const back = "/leads/new";
  await act(back, async () => {
    const user = await staff();
    const source = findSourceBySlug(field(form, "source"));
    if (!source) throw new Error("Pick a lead source.");
    const serviceCode = field(form, "service");
    const leadId = createLead({
      source,
      service: serviceCode ? findServiceByCode(serviceCode) : null,
      contactName: field(form, "contactName"),
      phone: field(form, "phone"),
      email: optional(form, "email"),
      companyName: field(form, "companyName"),
      country: field(form, "country"),
      city: optional(form, "city"),
      message: optional(form, "message"),
      ownerId: user.id,
    });
    done(`/leads/${leadId}`, "Lead captured.");
  });
}

export async function markLead(form: FormData) {
  const leadId = field(form, "leadId");
  await act(`/leads/${leadId}`, async () => {
    await staff();
    setLeadStatus(leadId, field(form, "status"));
    done(`/leads/${leadId}`, "Lead updated.");
  });
}

export async function convertLead(form: FormData) {
  const leadId = field(form, "leadId");
  await act(`/leads/${leadId}`, async () => {
    const user = await staff();
    const { getLead } = await import("@/server/store");
    const lead = getLead(leadId);
    if (!lead) throw new Error("Lead not found.");
    if (lead.customer_id) {
      done(`/customers/${lead.customer_id}`);
      return;
    }
    const customerId = createCustomer({
      companyName: lead.company_name,
      contactName: lead.contact_name,
      phone: lead.phone,
      email: lead.email,
      country: lead.country,
      city: lead.city,
      leadId: lead.id,
      actorId: user.id,
      actorLabel: user.name,
    });
    done(`/customers/${customerId}`, "Customer profile opened from this lead.");
  });
}

export async function saveCustomer(form: FormData) {
  await act("/customers", async () => {
    const user = await staff();
    const customerId = createCustomer({
      companyName: field(form, "companyName"),
      contactName: field(form, "contactName"),
      phone: field(form, "phone"),
      email: optional(form, "email"),
      country: field(form, "country"),
      city: optional(form, "city"),
      gstin: optional(form, "gstin"),
      billingAddress: optional(form, "billingAddress"),
      actorId: user.id,
      actorLabel: user.name,
    });
    done(`/customers/${customerId}`, "Customer created.");
  });
}

export async function editCustomer(form: FormData) {
  const customerId = field(form, "customerId");
  await act(`/customers/${customerId}`, async () => {
    await staff();
    updateCustomer(customerId, {
      companyName: field(form, "companyName"),
      contactName: field(form, "contactName"),
      phone: field(form, "phone"),
      email: optional(form, "email"),
      country: field(form, "country"),
      city: optional(form, "city"),
      gstin: optional(form, "gstin"),
      billingAddress: optional(form, "billingAddress"),
      zohoContactId: optional(form, "zohoContactId"),
    });
    done(`/customers/${customerId}`, "Customer profile updated.");
  });
}

export async function saveNote(form: FormData) {
  const customerId = field(form, "customerId");
  await act(`/customers/${customerId}`, async () => {
    const user = await staff();
    addCustomerNote(customerId, user.id, field(form, "body"));
    done(`/customers/${customerId}#activity`, "Note added to the customer profile.");
  });
}

export async function saveManualRate(form: FormData) {
  await act("/rates", async () => {
    await staff();
    const { saveRate } = await import("@/server/store");
    saveRate(field(form, "currency"), numberField(form, "inrPerUnit"), "manual");
    done("/rates", "Rate saved.");
  });
}

export async function refreshRates() {
  await act("/rates", async () => {
    await staff();
    const { fetchWeeklyRates } = await import("@/server/store");
    const day = await fetchWeeklyRates();
    done("/rates", `Weekly rates updated from ${day}.`);
  });
}
