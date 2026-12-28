import { useState } from "react";
import { MonthlyChart } from "./ChartLoader";
import { useDashboard } from "@/hooks/useDashboard";
import type { Rates } from "@/types/subscription";
import { dayKey, money } from "@/utils/billing";
export function Insights({
  rates = {},
  current,
}: {
  rates?: Rates;
  current: number;
}) {
  const { currency = "USD", payments = [], timeline = [] } = useDashboard();
  const [length, setLength] = useState(6),
    [offset, select] = useState(0);
  const today = new Date();
  const actuals = new Map<string, number>();
  for (const payment of payments) {
    const key = payment.paid.slice(0, 7);
    const rate =
      payment.currency === currency ? 1 : rates[payment.currency]?.value;
    actuals.set(key, (actuals.get(key) ?? 0) + payment.amount * (rate ?? NaN));
  }
  const values = Array.from({ length }, (_, i) => {
    const age = length - i - 1;
    const date = new Date(today.getFullYear(), today.getMonth() - age, 1);
    const month = dayKey(date).slice(0, 7);
    const snapshot = timeline.filter((s) => s.month <= month).at(-1);
    let value = age ? NaN : current;
    if (age && snapshot)
      value = Object.entries(snapshot.totals).reduce(
        (n, [key, v]) =>
          n +
          (v
            ? v *
              (key === currency ? 1 : (rates[key as keyof Rates]?.value ?? NaN))
            : 0),
        0,
      );
    return {
      date,
      paid: actuals.get(month),
      month,
      label: date.toLocaleString("en", { month: "short" }),
      value,
    };
  });
  const idx = length - offset - 1,
    point = values[idx],
    delta = point.value - values[idx - 1]?.value;
  const format = (n: number) =>
    Number.isFinite(n) ? money(n, currency) : "Unavailable";
  return (
    <section className="min-w-0 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">
          Spending trends
        </h2>
        <div className="flex rounded-full bg-slate-100 p-1">
          {[6, 12].map((n) => (
            <button
              key={n}
              aria-pressed={length === n}
              className="rounded-full px-3 py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:shadow-sm aria-pressed:text-teal-900"
              onClick={() => {
                setLength(n);
                select(0);
              }}
            >
              {n} months
            </button>
          ))}
        </div>
      </div>
      <div
        aria-live="polite"
        className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1"
      >
        <strong className="text-2xl tracking-tight tabular-nums">
          {format(point.value)}
        </strong>
        <span className="text-sm text-slate-600">
          {point.date.toLocaleString("en", { month: "long", year: "numeric" })}
        </span>
        {Number.isFinite(delta) && (
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900">
            {delta > 0 ? "+" : ""}
            {format(delta)} vs previous month
          </span>
        )}
      </div>
      <div
        aria-live="polite"
        className="mt-3 flex flex-wrap items-center gap-3 text-sm"
      >
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-teal-900" />
          Monthly estimate
        </span>
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#6366c4]" />
          Paid{" "}
          <b>{point.paid === undefined ? "No record" : format(point.paid)}</b>
        </span>
        {point.paid !== undefined &&
          Number.isFinite(point.paid - point.value) && (
            <span>
              {format(Math.abs(point.paid - point.value))}{" "}
              {point.paid >= point.value ? "above" : "below"} estimate
            </span>
          )}
      </div>
      <MonthlyChart
        points={values}
        currency={currency}
        index={idx}
        choose={(i) => select(length - i - 1)}
      />
      <p className="mt-3 text-sm text-slate-600">
        Amounts in {currency} at current rates. Paid includes only recorded
        payments.
        {values.some((v) => !Number.isFinite(v.value) && v.paid === undefined)
          ? " Italic dates have no available data."
          : ""}
      </p>
      {values.some((v) => Number.isNaN(v.paid)) && (
        <p role="status">
          Some payment totals need a current exchange rate. See Payment history
          for original amounts.
        </p>
      )}
    </section>
  );
}
