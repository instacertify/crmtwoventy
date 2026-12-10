export type RateMap = Record<string, number>;

export function inrPerUnit(currency: string, rates: RateMap) {
  if (currency === "INR") return 1;
  const rate = rates[currency];
  if (!rate || rate <= 0) throw new Error(`Add a weekly exchange rate for ${currency} before using it.`);
  return rate;
}

export function moneyRound(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function lineInr(input: { rate: number; quantity: number; taxPercent: number; currency: string }, rates: RateMap) {
  const base = moneyRound(input.rate * input.quantity * inrPerUnit(input.currency, rates));
  const tax = moneyRound(base * (input.taxPercent / 100));
  return { base, tax, total: moneyRound(base + tax) };
}

export function presentationAmount(inrAmount: number, currency: string, rates: RateMap) {
  return moneyRound(inrAmount / inrPerUnit(currency, rates));
}

export function rateIsStale(effectiveOn: string, now = new Date()) {
  const then = new Date(`${effectiveOn}T00:00:00Z`).getTime();
  return now.getTime() - then >= 7 * 24 * 60 * 60 * 1000;
}

export const FEE_TYPES = [
  ["professional", "Professional fees"],
  ["government", "Government fees"],
  ["testing", "Laboratory testing"],
  ["other", "Other"],
] as const;

export type FeeType = (typeof FEE_TYPES)[number][0];

export function feeLabel(feeType: string) {
  return FEE_TYPES.find((item) => item[0] === feeType)?.[1] ?? feeType;
}
