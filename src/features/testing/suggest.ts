import { inrPerUnit, type RateMap } from "@/features/money/convert";

export type PricedOffer = {
  id: string;
  labId: string;
  labName: string;
  city: string | null;
  country: string;
  testName: string;
  standardCode: string;
  purchasePrice: number;
  currency: string;
  tatDays: number;
  inr: number;
  best: boolean;
};

export function rankOffers(
  offers: Omit<PricedOffer, "inr" | "best">[],
  rates: RateMap,
): PricedOffer[] {
  const priced = offers.map((offer) => ({
    ...offer,
    inr: offer.purchasePrice * inrPerUnit(offer.currency, rates),
    best: false,
  }));
  priced.sort((a, b) => a.inr - b.inr || a.tatDays - b.tatDays);
  if (priced[0]) priced[0].best = true;
  return priced;
}
