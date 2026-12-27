export interface Deal {
  id: string;
  title: string;
  market: string;
  year: number;
  km: number;
  imageUrl: string | null;
  priceEur: number;
  priceChf: number;
  marketPriceChf: number;
  profitEur: number;
  dealScore: number;
  freshMfk: boolean;
  summary: string;
  url: string;
  createdAt: string;
}

/** Ajo që i duhet kartës në Hero; e njëjtë për kapjet reale dhe për shembujt. */
export type HeroCar = Pick<
  Deal,
  "id" | "title" | "market" | "year" | "km" | "imageUrl" | "priceEur" | "priceChf" | "marketPriceChf" | "profitEur" | "url"
>;
