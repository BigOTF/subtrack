export const currencies = ["NGN", "USD", "GBP", "EUR"] as const;
export type Currency = (typeof currencies)[number];
export type Rates = Partial<Record<Currency, { value: number; date: string }>>;
export type Plan = {
  id: string;
  name: string;
  category: string;
  price: number;
  currency?: Currency;
  annual: boolean;
  date: string;
  paused: boolean;
};
