CREATE TABLE standards (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  body TEXT NOT NULL
);

CREATE TABLE labs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT,
  contact TEXT,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE lab_offers (
  id TEXT PRIMARY KEY,
  lab_id TEXT NOT NULL REFERENCES labs(id),
  standard_id TEXT NOT NULL REFERENCES standards(id),
  test_name TEXT NOT NULL,
  purchase_price REAL NOT NULL,
  currency TEXT NOT NULL,
  tat_days INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  UNIQUE (lab_id, standard_id, test_name)
);

CREATE TABLE test_requests (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  project_id TEXT REFERENCES projects(id),
  lab_id TEXT REFERENCES labs(id),
  offer_id TEXT REFERENCES lab_offers(id),
  standard_id TEXT REFERENCES standards(id),
  test_name TEXT NOT NULL,
  product_name TEXT,
  product_model TEXT,
  brand TEXT,
  manufacturer TEXT,
  country_of_origin TEXT,
  quantity TEXT,
  sample_notes TEXT,
  sold_price REAL,
  sold_currency TEXT,
  purchase_price REAL,
  purchase_currency TEXT,
  sold_inr REAL,
  purchase_inr REAL,
  rate_snapshot TEXT NOT NULL,
  status TEXT NOT NULL,
  share_token TEXT UNIQUE,
  trace_code TEXT UNIQUE,
  created_at TEXT NOT NULL
);

CREATE TABLE tracking_events (
  id TEXT PRIMARY KEY,
  test_request_id TEXT NOT NULL REFERENCES test_requests(id),
  status TEXT NOT NULL,
  note TEXT,
  actor_label TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE reports (
  id TEXT PRIMARY KEY,
  test_request_id TEXT NOT NULL REFERENCES test_requests(id),
  customer_id TEXT NOT NULL REFERENCES customers(id),
  report_number TEXT NOT NULL,
  file_path TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX test_requests_customer_idx ON test_requests(customer_id);
CREATE INDEX reports_customer_idx ON reports(customer_id);
