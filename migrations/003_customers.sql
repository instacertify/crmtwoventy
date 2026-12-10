CREATE TABLE customers (
  id TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT,
  phone TEXT,
  email TEXT,
  gstin TEXT,
  billing_address TEXT,
  zoho_contact_id TEXT,
  lead_id TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE contacts (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  is_primary INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE leads (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES lead_sources(id),
  service_id TEXT REFERENCES services(id),
  contact_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  company_name TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'quoted', 'won', 'lost')),
  owner_id TEXT REFERENCES users(id),
  customer_id TEXT REFERENCES customers(id),
  created_at TEXT NOT NULL
);

CREATE INDEX leads_status_idx ON leads(status);
CREATE INDEX leads_customer_idx ON leads(customer_id);
CREATE INDEX customers_company_idx ON customers(company_name);
