import { all, get, run } from "@/server/db";
import { id, nowIso, slugify } from "@/server/format";
import { hashApiKey, newApiKey } from "@/server/secrets";

export type SourceRow = { id: string; name: string; slug: string; kind: string; active: number; created_at: string };
export type ServiceRow = {
  id: string;
  code: string;
  name: string;
  category: "consulting" | "testing" | "certification" | "registration";
  description: string;
  active: number;
  created_at: string;
};

export function listSources() {
  return all<SourceRow>("SELECT * FROM lead_sources ORDER BY name");
}

export function createSource(name: string, kind = "custom") {
  const clean = name.trim();
  if (!clean) throw new Error("Source name is required.");
  const slug = slugify(clean);
  if (!slug) throw new Error("Source name is required.");
  if (get("SELECT id FROM lead_sources WHERE slug = ?", [slug])) throw new Error("That source already exists.");
  const sourceId = id();
  run("INSERT INTO lead_sources (id, name, slug, kind, active, created_at) VALUES (?, ?, ?, ?, 1, ?)", [
    sourceId,
    clean,
    slug,
    kind,
    nowIso(),
  ]);
  return sourceId;
}

export function findSourceBySlug(slug: string) {
  return get<SourceRow>("SELECT * FROM lead_sources WHERE slug = ? AND active = 1", [slug]);
}

export function listServices() {
  return all<ServiceRow>("SELECT * FROM services ORDER BY name");
}

export function createService(input: { name: string; category: ServiceRow["category"]; description?: string }) {
  const name = input.name.trim();
  if (!name) throw new Error("Service name is required.");
  const code = slugify(name).replace(/-/g, "_").slice(0, 40);
  if (get("SELECT id FROM services WHERE code = ?", [code])) throw new Error("That service already exists.");
  const serviceId = id();
  run("INSERT INTO services (id, code, name, category, description, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)", [
    serviceId,
    code,
    name,
    input.category,
    input.description?.trim() ?? "",
    nowIso(),
  ]);
  return serviceId;
}

export function findServiceByCode(code: string) {
  return get<ServiceRow>("SELECT * FROM services WHERE code = ? OR id = ?", [code, code]);
}

export type ApiKeyRow = {
  id: string;
  name: string;
  key_hash: string;
  key_prefix: string;
  source_id: string;
  active: number;
  created_at: string;
};

export function listApiKeys() {
  return all<ApiKeyRow & { source_name: string }>(
    `SELECT api_keys.*, lead_sources.name AS source_name
     FROM api_keys JOIN lead_sources ON lead_sources.id = api_keys.source_id
     ORDER BY api_keys.created_at DESC`,
  );
}

export function createApiKey(name: string, sourceId: string) {
  if (!name.trim()) throw new Error("Key name is required.");
  if (!get("SELECT id FROM lead_sources WHERE id = ?", [sourceId])) throw new Error("Pick a lead source for this key.");
  const raw = newApiKey();
  run("INSERT INTO api_keys (id, name, key_hash, key_prefix, source_id, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)", [
    id(),
    name.trim(),
    hashApiKey(raw),
    raw.slice(0, 12),
    sourceId,
    nowIso(),
  ]);
  return raw;
}

export function findActiveApiKey(hash: string) {
  return get<ApiKeyRow>("SELECT * FROM api_keys WHERE key_hash = ? AND active = 1", [hash]);
}
