CREATE TABLE quotation_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  intro TEXT NOT NULL,
  terms TEXT NOT NULL,
  bank_details TEXT NOT NULL,
  validity_days INTEGER NOT NULL DEFAULT 15,
  default_tax_percent REAL NOT NULL DEFAULT 18,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE template_lines (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES quotation_templates(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  fee_type TEXT NOT NULL CHECK (fee_type IN ('professional', 'government', 'testing', 'other')),
  service_id TEXT REFERENCES services(id),
  description TEXT NOT NULL,
  standard_code TEXT,
  sac TEXT,
  quantity REAL NOT NULL,
  rate REAL NOT NULL,
  currency TEXT NOT NULL,
  tax_percent REAL NOT NULL
);

CREATE TABLE quotations (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  template_id TEXT REFERENCES quotation_templates(id),
  title TEXT NOT NULL,
  presentation_currency TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'shared', 'approved', 'rejected')),
  valid_until TEXT,
  internal_notes TEXT,
  terms TEXT NOT NULL,
  intro TEXT NOT NULL,
  bank_details TEXT NOT NULL,
  share_token TEXT UNIQUE,
  shared_at TEXT,
  decided_at TEXT,
  decision_note TEXT,
  rate_snapshot TEXT NOT NULL,
  inr_subtotal REAL NOT NULL DEFAULT 0,
  inr_tax REAL NOT NULL DEFAULT 0,
  inr_total REAL NOT NULL DEFAULT 0,
  zoho_pi_id TEXT,
  zoho_pi_number TEXT,
  zoho_status TEXT,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE quotation_lines (
  id TEXT PRIMARY KEY,
  quotation_id TEXT NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  fee_type TEXT NOT NULL CHECK (fee_type IN ('professional', 'government', 'testing', 'other')),
  service_id TEXT REFERENCES services(id),
  description TEXT NOT NULL,
  standard_code TEXT,
  sac TEXT,
  quantity REAL NOT NULL,
  rate REAL NOT NULL,
  currency TEXT NOT NULL,
  tax_percent REAL NOT NULL,
  inr_amount REAL NOT NULL,
  inr_tax REAL NOT NULL
);

CREATE INDEX quotations_customer_idx ON quotations(customer_id);
CREATE INDEX quotations_status_idx ON quotations(status);
