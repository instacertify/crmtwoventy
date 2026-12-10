CREATE TABLE currencies (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  symbol TEXT NOT NULL,
  is_primary INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE exchange_rates (
  id TEXT PRIMARY KEY,
  currency TEXT NOT NULL REFERENCES currencies(code),
  inr_per_unit REAL NOT NULL,
  effective_on TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX exchange_rates_currency_idx ON exchange_rates(currency, effective_on);
