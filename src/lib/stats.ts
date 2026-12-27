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
