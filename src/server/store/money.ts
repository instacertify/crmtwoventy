import { rateIsStale, type RateMap } from "@/features/money/convert";
import { all, get, run } from "@/server/db";
import { id, nowIso, todayKolkata } from "@/server/format";

export type CurrencyRow = { code: string; name: string; symbol: string; is_primary: number };
export type RateRow = { id: string; currency: string; inr_per_unit: number; effective_on: string; source: string; created_at: string };

const DEFAULTS: CurrencyRow[] = [
  { code: "INR", name: "Indian Rupee", symbol: "₹", is_primary: 1 },
  { code: "USD", name: "US Dollar", symbol: "$", is_primary: 0 },
  { code: "EUR", name: "Euro", symbol: "€", is_primary: 0 },
  { code: "GBP", name: "British Pound", symbol: "£", is_primary: 0 },
  { code: "AED", name: "UAE Dirham", symbol: "AED", is_primary: 0 },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", is_primary: 0 },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", is_primary: 0 },
];

export function ensureCurrencies() {
  for (const currency of DEFAULTS) {
    run("INSERT OR IGNORE INTO currencies (code, name, symbol, is_primary) VALUES (?, ?, ?, ?)", [
      currency.code,
      currency.name,
      currency.symbol,
      currency.is_primary,
    ]);
  }
}

export function listCurrencies() {
  ensureCurrencies();
  return all<CurrencyRow>("SELECT * FROM currencies ORDER BY is_primary DESC, code");
}

export function listRates() {
  return all<RateRow>("SELECT * FROM exchange_rates ORDER BY effective_on DESC, currency");
}

export function latestRateMap(): { rates: RateMap; effectiveOn: string | null; source: string | null } {
  ensureCurrencies();
  const rows = all<RateRow>("SELECT * FROM exchange_rates ORDER BY effective_on ASC, created_at ASC");
  const rates: RateMap = { INR: 1 };
  let effectiveOn: string | null = null;
  let source: string | null = null;
  for (const row of rows) {
    rates[row.currency] = row.inr_per_unit;
    if (!effectiveOn || row.effective_on >= effectiveOn) {
      effectiveOn = row.effective_on;
      source = row.source;
    }
  }
  return { rates, effectiveOn, source };
}

export function ratesAreStale(now = new Date()) {
  const { effectiveOn } = latestRateMap();
  if (!effectiveOn) return true;
  return rateIsStale(effectiveOn, now);
}

export function saveRate(currency: string, inrPerUnit: number, source: string, effectiveOn = todayKolkata()) {
  if (currency === "INR") throw new Error("INR is the primary currency and stays at 1.");
  if (!get("SELECT code FROM currencies WHERE code = ?", [currency])) throw new Error("Unknown currency.");
  if (!(inrPerUnit > 0)) throw new Error("Exchange rate must be greater than zero.");
  run("INSERT INTO exchange_rates (id, currency, inr_per_unit, effective_on, source, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    id(),
    currency,
    inrPerUnit,
    effectiveOn,
    source,
    nowIso(),
  ]);
}

export async function fetchWeeklyRates() {
  ensureCurrencies();
  const codes = listCurrencies().map((currency) => currency.code).filter((code) => code !== "INR");
  const response = await fetch(`https://api.frankfurter.app/latest?from=INR&to=${codes.join(",")}`);
  if (!response.ok) throw new Error(`Exchange rate service returned HTTP ${response.status}. Enter the rate manually.`);
  const body = (await response.json()) as { rates?: Record<string, number>; date?: string };
  if (!body.rates) throw new Error("Exchange rate service returned no rates.");
  const effectiveOn = body.date ?? todayKolkata();
  for (const [currency, foreignPerInr] of Object.entries(body.rates)) {
    if (!(foreignPerInr > 0)) continue;
    saveRate(currency, Number((1 / foreignPerInr).toFixed(4)), "frankfurter-weekly", effectiveOn);
  }
  return effectiveOn;
}
