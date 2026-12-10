CREATE TABLE drive_items (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  project_id TEXT REFERENCES projects(id),
  kind TEXT NOT NULL CHECK (kind IN ('file', 'credential', 'document')),
  name TEXT NOT NULL,
  notes TEXT,
  secret_cipher TEXT,
  file_path TEXT,
  renewal_on TEXT,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL
);

CREATE INDEX drive_items_customer_idx ON drive_items(customer_id);
CREATE INDEX drive_items_renewal_idx ON drive_items(renewal_on);
