CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  quotation_id TEXT REFERENCES quotations(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('consulting', 'testing', 'certification', 'registration')),
  status TEXT NOT NULL CHECK (status IN ('open', 'in_progress', 'completed')),
  created_at TEXT NOT NULL
);

CREATE TABLE project_rooms (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  project_id TEXT UNIQUE REFERENCES projects(id),
  title TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX project_rooms_customer_idx ON project_rooms(customer_id);

CREATE TABLE work_logs (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES project_rooms(id),
  user_id TEXT REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE customer_notes (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  user_id TEXT REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX projects_customer_idx ON projects(customer_id);
