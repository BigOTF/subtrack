export const currencies = ["NGN", "USD", "GBP", "EUR"] as const;
export type Currency = (typeof currencies)[number];
export type Rates = Partial<Record<Currency, { value: number; date: string }>>;
export type Plan = {
  split?: number;
  payment?: (typeof methods)[number];
  trial?: boolean;
  logo?: string;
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
export const methods = [
  "Bank",
  "Card",
  "Virtual dollar card",
  "Wallet",
  "Other",
] as const;

export type Payment = {
  planId: string;
  name: string;
  due: string;
  paid: string;
  amount: number;
  currency: Currency;
};
