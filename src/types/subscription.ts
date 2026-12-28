export const currencies = ["NGN", "USD", "GBP", "EUR"] as const;
export type Currency = (typeof currencies)[number];
export type Rates = Partial<Record<Currency, { value: number; date: string }>>;
export type Plan = {split?:number;payment?:string;trial?:boolean;logo?:string;
  history?: {
    date: string;
    price: number;
    currency: Currency;
    annual: boolean;
  }[];
  id: string;
  name: string;
  category: string;
  price: number;
  currency?: Currency;
  annual: boolean;
  date: string;
  paused: boolean;
};
export type Snapshot = {
  month: string;
  totals: Partial<Record<Currency, number>>;
};
