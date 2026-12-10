CREATE TABLE document_requirements (
  id TEXT PRIMARY KEY,
  service_id TEXT REFERENCES services(id),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  required INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE document_requests (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  project_id TEXT REFERENCES projects(id),
  service_id TEXT REFERENCES services(id),
  title TEXT NOT NULL,
  share_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('open', 'frozen')),
  frozen_at TEXT,
  frozen_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL
);

CREATE TABLE document_submissions (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES document_requests(id),
  requirement_id TEXT REFERENCES document_requirements(id),
  label TEXT NOT NULL,
  file_path TEXT,
  original_name TEXT,
  uploaded_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX document_requests_customer_idx ON document_requests(customer_id);
