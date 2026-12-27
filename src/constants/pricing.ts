import type { Currency } from "@/types/subscription";

// Standard monthly prices only. Check each regional source before updating.
type Listing = {
  region: string;
  url: string;
  prices: Record<string, number>;
  checked: string;
};
const spotify = (
  country: string,
  region: string,
  [Individual, Student, Duo, Family]: number[],
): Listing => ({
  region,
  url: "https://www.spotify.com/" + country + "/premium/",
  prices: { Individual, Student, Duo, Family },
  checked: "27 Dec 2026",
});
const cloud = (
  region: string,
  [small, medium, large, xl, xxl]: number[],
): Listing => ({
  region,
  url: "https://support.apple.com/en-ng/108047",
  prices: {
    "50 GB": small,
    "200 GB": medium,
    "2 TB": large,
    "6 TB": xl,
    "12 TB": xxl,
  },
  checked: "27 Dec 2026",
});
const catalog: Record<string, Partial<Record<Currency, Listing>>> = {
  spotify: {
    NGN: spotify("ng", "Nigeria", [1600, 800, 2100, 2500]),
    USD: spotify("us", "US", [12.99, 6.99, 18.99, 21.99]),
    GBP: spotify("uk", "UK", [12.99, 5.99, 17.99, 21.99]),
    EUR: spotify("ie", "Ireland", [12.99, 6.99, 18.99, 22.99]),
  },
  icloud: {
    NGN: cloud("Nigeria", [1300, 4500, 14900, 39900, 66900]),
    USD: cloud("US", [0.99, 2.99, 9.99, 29.99, 59.99]),
    GBP: cloud("UK", [0.99, 2.99, 8.99, 26.99, 54.99]),
    EUR: cloud("Euro pricing", [0.99, 2.99, 9.99, 29.99, 59.99]),
  },
  gotv: {
    NGN: {
      region: "Nigeria",
      url: "https://www.gotvafrica.com/en-ng",
      prices: { Easy: 4000, Starter: 6000, Select: 11000, Sports: 21000 },
      checked: "27 Dec 2026",
    },
  },
  dstv: {
    NGN: {
      region: "Nigeria",
      url: "https://www.dstv.com/en-ng/",
      prices: { Starter: 6000, Select: 11000, Sports: 21000, Premium: 44500 },
      checked: "27 Dec 2026",
    },
  },
};
export function monthlyListing(service: string, currency: Currency) {
  const name = service
    .trim()
    .toLowerCase()
    .replace(/^apple\s+icloud/, "icloud")
    .replace(/^(go|ds?)\s+tv\b/, "$1tv");
  const key = name.match(/^(spotify|icloud|dstv|gotv)\b/)?.[1];
  return key ? catalog[key]?.[currency] : undefined;
}
