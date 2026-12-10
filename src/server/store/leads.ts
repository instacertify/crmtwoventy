import { assertParty } from "@/features/leads/validate";
import { all, get, run } from "@/server/db";
import { id, nowIso } from "@/server/format";
import { findServiceByCode, findSourceBySlug, type ServiceRow, type SourceRow } from "./catalog";
import { logActivity } from "./common";

export type LeadRow = {
  id: string;
  source_id: string;
  service_id: string | null;
  contact_name: string;
  phone: string;
  email: string | null;
  company_name: string;
  country: string;
  city: string | null;
  message: string | null;
  status: string;
  owner_id: string | null;
  customer_id: string | null;
  created_at: string;
  source_name?: string;
  service_name?: string;
};

export function listLeads() {
  return all<LeadRow>(
    `SELECT leads.*, lead_sources.name AS source_name, services.name AS service_name
     FROM leads
     JOIN lead_sources ON lead_sources.id = leads.source_id
     LEFT JOIN services ON services.id = leads.service_id
     ORDER BY leads.created_at DESC`,
  );
}

export function getLead(leadId: string) {
  return get<LeadRow>(
    `SELECT leads.*, lead_sources.name AS source_name, services.name AS service_name
     FROM leads
     JOIN lead_sources ON lead_sources.id = leads.source_id
     LEFT JOIN services ON services.id = leads.service_id
     WHERE leads.id = ?`,
    [leadId],
  );
}

export function createLead(input: {
  source: SourceRow;
  service?: ServiceRow | null;
  contactName: string;
  phone: string;
  email?: string | null;
  companyName: string;
  country: string;
  city?: string | null;
  message?: string | null;
  ownerId?: string | null;
}) {
  assertParty(input);
  const leadId = id();
  run(
    `INSERT INTO leads (
      id, source_id, service_id, contact_name, phone, email, company_name, country, city, message, status, owner_id, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
    [
      leadId,
      input.source.id,
      input.service?.id ?? null,
      input.contactName.trim(),
      input.phone.trim(),
      input.email?.trim() || null,
      input.companyName.trim(),
      input.country.trim(),
      input.city?.trim() || null,
      input.message?.trim() || null,
      input.ownerId ?? null,
      nowIso(),
    ],
  );
  return leadId;
}

export function resolveLeadRefs(sourceSlug: string | undefined, fallbackSourceId: string, serviceCode?: string | null) {
  const source = sourceSlug ? findSourceBySlug(sourceSlug) : get<SourceRow>("SELECT * FROM lead_sources WHERE id = ?", [fallbackSourceId]);
  if (!source) throw new Error("Unknown lead source. Add it in Sources, then send the slug.");
  const service = serviceCode ? findServiceByCode(serviceCode) : undefined;
  if (serviceCode && !service) throw new Error("Unknown service code.");
  return { source, service: service ?? null };
}

export function setLeadStatus(leadId: string, status: string) {
  run("UPDATE leads SET status = ? WHERE id = ?", [status, leadId]);
}

export function attachLeadCustomer(leadId: string, customerId: string) {
  run("UPDATE leads SET customer_id = ?, status = 'qualified' WHERE id = ?", [customerId, leadId]);
}

export type CustomerRow = {
  id: string;
  company_name: string;
  country: string;
  city: string | null;
  phone: string | null;
  email: string | null;
  gstin: string | null;
  billing_address: string | null;
  zoho_contact_id: string | null;
  lead_id: string | null;
  created_at: string;
};

export function listCustomers(query?: string) {
  if (query?.trim()) {
    const like = `%${query.trim()}%`;
    return all<CustomerRow>(
      `SELECT * FROM customers
       WHERE company_name LIKE ? OR phone LIKE ? OR city LIKE ? OR email LIKE ?
       ORDER BY company_name`,
      [like, like, like, like],
    );
  }
  return all<CustomerRow>("SELECT * FROM customers ORDER BY company_name");
}

export function getCustomer(customerId: string) {
  return get<CustomerRow>("SELECT * FROM customers WHERE id = ?", [customerId]);
}

export function createCustomer(input: {
  companyName: string;
  contactName: string;
  phone: string;
  email?: string | null;
  country: string;
  city?: string | null;
  gstin?: string | null;
  billingAddress?: string | null;
  leadId?: string | null;
  actorId?: string | null;
  actorLabel: string;
}) {
  assertParty({
    contactName: input.contactName,
    phone: input.phone,
    companyName: input.companyName,
    country: input.country,
    city: input.city,
    email: input.email,
  });
  const customerId = id();
  const created = nowIso();
  run(
    `INSERT INTO customers (
      id, company_name, country, city, phone, email, gstin, billing_address, lead_id, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      customerId,
      input.companyName.trim(),
      input.country.trim(),
      input.city?.trim() || null,
      input.phone.trim(),
      input.email?.trim() || null,
      input.gstin?.trim() || null,
      input.billingAddress?.trim() || null,
      input.leadId ?? null,
      created,
    ],
  );
  run("INSERT INTO contacts (id, customer_id, name, phone, email, is_primary) VALUES (?, ?, ?, ?, ?, 1)", [
    id(),
    customerId,
    input.contactName.trim(),
    input.phone.trim(),
    input.email?.trim() || null,
  ]);
  run(
    "INSERT INTO project_rooms (id, customer_id, project_id, title, created_at) VALUES (?, ?, NULL, 'Customer room', ?)",
    [id(), customerId, created],
  );
  if (input.leadId) attachLeadCustomer(input.leadId, customerId);
  logActivity({
    customerId,
    actorId: input.actorId,
    actorLabel: input.actorLabel,
    action: "customer.created",
    entityType: "customer",
    entityId: customerId,
    summary: `Opened the customer profile for ${input.companyName.trim()}.`,
  });
  return customerId;
}

export function updateCustomer(
  customerId: string,
  input: {
    companyName: string;
    phone: string;
    email?: string | null;
    country: string;
    city?: string | null;
    gstin?: string | null;
    billingAddress?: string | null;
    zohoContactId?: string | null;
    contactName: string;
  },
) {
  assertParty({
    contactName: input.contactName,
    phone: input.phone,
    companyName: input.companyName,
    country: input.country,
    city: input.city,
    email: input.email,
  });
  run(
    `UPDATE customers
     SET company_name = ?, phone = ?, email = ?, country = ?, city = ?, gstin = ?, billing_address = ?, zoho_contact_id = ?
     WHERE id = ?`,
    [
      input.companyName.trim(),
      input.phone.trim(),
      input.email?.trim() || null,
      input.country.trim(),
      input.city?.trim() || null,
      input.gstin?.trim() || null,
      input.billingAddress?.trim() || null,
      input.zohoContactId?.trim() || null,
      customerId,
    ],
  );
}

export function listContacts(customerId: string) {
  return all<{ id: string; name: string; phone: string | null; email: string | null; is_primary: number }>(
    "SELECT id, name, phone, email, is_primary FROM contacts WHERE customer_id = ? ORDER BY is_primary DESC, name",
    [customerId],
  );
}

export function leadsForCustomer(customerId: string) {
  return all<LeadRow>("SELECT * FROM leads WHERE customer_id = ? ORDER BY created_at DESC", [customerId]);
}

export function addCustomerNote(customerId: string, userId: string, body: string) {
  const text = body.trim();
  if (!text) throw new Error("Write the note before saving it.");
  run("INSERT INTO customer_notes (id, customer_id, user_id, body, created_at) VALUES (?, ?, ?, ?, ?)", [
    id(),
    customerId,
    userId,
    text,
    nowIso(),
  ]);
  logActivity({
    customerId,
    actorId: userId,
    actorLabel: "Staff",
    action: "note.added",
    entityType: "note",
    entityId: customerId,
    summary: text.slice(0, 180),
  });
}

export function listCustomerNotes(customerId: string) {
  return all<{ id: string; body: string; created_at: string; user_name: string | null }>(
    `SELECT customer_notes.id, customer_notes.body, customer_notes.created_at, users.name AS user_name
     FROM customer_notes LEFT JOIN users ON users.id = customer_notes.user_id
     WHERE customer_notes.customer_id = ? ORDER BY customer_notes.created_at DESC`,
    [customerId],
  );
}
