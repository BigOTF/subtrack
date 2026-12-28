import type { Plan, Snapshot } from "@/types/subscription";
import { dayKey, monthly } from "./billing";
export function record(
  before: Plan[],
  after: Plan[],
  timeline: Snapshot[] = [],
  now = new Date(),
) {
  const date = dayKey(now),
    month = date.slice(0, 7);
  const totals: Snapshot["totals"] = {};
  const previous = new Map(before.map((p) => [p.id, p]));
  const plans = after.map((p) => {
    const key = p.currency ?? "USD";
    totals[key] = (totals[key] ?? 0) + monthly(p);
    const old = previous.get(p.id);
    const history = old?.history ?? p.history ?? [];
    if (
      old &&
      !history.length &&
      (old.price !== p.price ||
        old.annual !== p.annual ||
        (old.currency ?? "USD") !== key)
    )
      return {
        ...p,
        history: [
          {
            date,
            price: old.price,
            currency: old.currency ?? "USD",
            annual: old.annual,
          },
          { date, price: p.price, currency: key, annual: p.annual },
        ],
      };
    if (
      old &&
      old.price === p.price &&
      (old.currency ?? "USD") === key &&
      old.annual === p.annual &&
      history.length
    )
      return { ...p, history };
    return {
      ...p,
      history: [
        ...history,
        { date, price: p.price, currency: key, annual: p.annual },
      ].slice(-12),
    };
  });
  return {
    plans,
    timeline: [...timeline.filter((s) => s.month !== month), { month, totals }]
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12),
  };
}
