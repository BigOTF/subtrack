import type { Plan, Currency, Rates } from "@/types/subscription";
export const money = (n: number, currency: Currency = "USD") =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  });
export const dayKey = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function renewal(p: Plan, today: Date) {
  const start = new Date(p.date + "T00:00:00");
  let next = start;
  for (let i = 1; dayKey(next) < dayKey(today); i++) {
    const month = start.getMonth() + i * (p.annual ? 12 : 1);
    next = new Date(
      start.getFullYear(),
      month,
      Math.min(
        start.getDate(),
        new Date(start.getFullYear(), month + 1, 0).getDate(),
      ),
    );
  }
  return next;
}
export const monthly = (p: Plan) =>
  p.paused ? 0 : p.price / (p.annual ? 12 : 1);
export const total = (plans: Plan[]) =>
  plans.reduce((sum, p) => sum + monthly(p), 0);

export function convertPlans(plans: Plan[], base: Currency, rates: Rates = {}) {
  const included: Plan[] = [];
  const missing = new Set<Currency>();
  for (const plan of plans) {
    const source = plan.currency ?? "USD";
    const rate = source === base ? 1 : rates[source]?.value;
    if (!rate) {
      missing.add(source);
      continue;
    }
    included.push({ ...plan, price: plan.price * rate, currency: base });
  }
  return { included, missing: [...missing] };
}
