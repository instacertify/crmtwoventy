CREATE TABLE activities (
  id TEXT PRIMARY KEY,
  customer_id TEXT,
  actor_id TEXT,
  actor_label TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  summary TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX activities_customer_idx ON activities(customer_id, created_at);

CREATE TABLE zoho_sync (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  local_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'synced', 'failed')),
  zoho_id TEXT,
  message TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE receivables (
  id TEXT PRIMARY KEY,
  customer_id TEXT REFERENCES customers(id),
  quotation_id TEXT REFERENCES quotations(id),
  invoice_number TEXT,
  currency TEXT NOT NULL,
  amount_inr REAL NOT NULL,
  balance_inr REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('proforma', 'open', 'partial', 'paid')),
  zoho_invoice_id TEXT,
  issued_on TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX receivables_customer_idx ON receivables(customer_id);

CREATE TABLE integration_settings (
  id TEXT PRIMARY KEY,
  config TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
