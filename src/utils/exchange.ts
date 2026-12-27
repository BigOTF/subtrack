import type { Currency, Rates } from "@/types/subscription";
export type Quotes = { date: string; values: Record<Currency, number> };
// Dated CBN publication for first use during a temporary outage.
export const snapshot: Quotes = {
  date: "2026-12-24",
  values: { USD: 1397.46, NGN: 1, EUR: 1495.1663, GBP: 1786.4324 },
};
export function usable(q: Quotes, now = Date.now()) {
  const age = now - Date.parse(q.date + "T00:00:00Z");
  return (
    age >= -3600000 &&
    age < 10 * 86400000 &&
    ["USD", "GBP", "EUR", "NGN"].every(
      (c) =>
        Number.isFinite(q.values[c as Currency]) && q.values[c as Currency] > 0,
    )
  );
}
export function latestQuotes(
  dollars: unknown,
  others: unknown,
  now = Date.now(),
) {
  if (!Array.isArray(dollars) || !Array.isArray(others)) return null;
  const rows = new Map<string, Quotes>();
  for (const row of dollars) {
    const stamp = Date.parse(
      String(row?.ratedate).replaceAll("-", " ") + " UTC",
    );
    if (!Number.isFinite(stamp)) continue;
    const date = new Date(stamp).toISOString().slice(0, 10);
    rows.set(date, {
      date,
      values: { NGN: 1, USD: Number(row.weightedAvgRate), GBP: 0, EUR: 0 },
    });
  }
  for (const row of others) {
    const quote = rows.get(row?.ratedate);
    if (!quote) continue;
    if (row.currency === "POUNDS STERLING")
      quote.values.GBP = Number(row.centralrate);
    if (row.currency === "EURO") quote.values.EUR = Number(row.centralrate);
  }
  return (
    [...rows.values()]
      .filter((q) => usable(q, now))
      .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null
  );
}
export function relativeRates(q: Quotes, base: Currency): Rates {
  return Object.fromEntries(
    Object.entries(q.values).map(([code, n]) => [
      code,
      { value: n / q.values[base], date: q.date },
    ]),
  );
}
