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

export function chargesInMonth(plans: Plan[], month: Date) {
  const y = month.getFullYear(),
    m = month.getMonth();
  const last = new Date(y, m + 1, 0).getDate();
  return plans
    .flatMap((plan) => {
      const anchor = new Date(plan.date + "T00:00:00");
      if (
        plan.paused ||
        anchor > new Date(y, m, last) ||
        (plan.annual && anchor.getMonth() !== m)
      )
        return [];
      return [{ day: Math.min(last, anchor.getDate()), plan }];
    })
    .sort((a, b) => a.day - b.day);
}

export function cashFlow(plans: Plan[], month: Date) {
  const recurring = plans.filter(
    (p) =>
      !p.paused &&
      new Date(p.date + "T00:00:00") <=
        new Date(month.getFullYear(), month.getMonth() + 1, 0),
  );
  return {
    scheduled: chargesInMonth(plans, month).reduce(
      (sum, b) => sum + b.plan.price,
      0,
    ),
    average: total(recurring),
  };
}

export function reminderDates(
  plans: Plan[],
  preference: { days: number; zone: string },
  now: Date,
) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: preference.zone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const part = (name: string) =>
    Number(parts.find((item) => item.type === name)?.value);
  const today = new Date(part("year"), part("month") - 1, part("day"));
  const end = new Date(today);
  end.setDate(end.getDate() + preference.days);
  return plans
    .filter((plan) => !plan.paused)
    .flatMap((plan) => {
      const next = renewal(plan, today);
      return next > today && next <= end ? [{ plan, due: dayKey(next) }] : [];
    });
}
