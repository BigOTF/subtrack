import { useState } from "react";
import { motion } from "framer-motion";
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
  const { currency = "USD", timeline = [] } = useDashboard();
  const [length, setLength] = useState(6),
    [offset, select] = useState(0);
  const today = new Date();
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
      month,
      label: date.toLocaleString("en", { month: "short" }),
      value,
    };
  });
  const max = Math.max(
    1,
    ...values.map((v) => v.value).filter(Number.isFinite),
  );
  const idx = length - offset - 1,
    point = values[idx],
    delta = point.value - values[idx - 1]?.value;
  const format = (n: number) =>
    Number.isFinite(n) ? money(n, currency) : "Unavailable";
  const [expanded, expand] = useState(false);
  return (
    <details
      onToggle={(event) => expand(event.currentTarget.open)}
      className="rounded-3xl bg-white border border-black/10 p-5"
    >
      <summary className="cursor-pointer font-semibold">
        Spending trends{" "}
        <span className="ml-2 text-sm text-teal-800">
          {Number.isFinite(delta) && !offset
            ? (delta > 0 ? "+" : "") + format(delta) + " vs last month"
            : ""}
        </span>
      </summary>
      {expanded && (
        <>
          <div className="mt-5 flex flex-wrap justify-between gap-3">
            <div aria-live="polite">
              {point.month} <b>{format(point.value)}</b>
              <p className="text-sm">
                {Number.isFinite(delta)
                  ? (delta > 0 ? "+" : "") +
                    format(delta) +
                    " vs previous month"
                  : ""}
              </p>
            </div>
            <div>
              {[6, 12].map((n) => (
                <button
                  key={n}
                  className={
                    "rounded-full px-3 py-2 text-sm " +
                    (length === n ? "bg-teal-800 text-white" : "")
                  }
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
          <div className="mt-4 flex h-36 gap-1">
            {values.map(({ month, label, value }, i) => (
              <button
                key={month}
                aria-label={month + " " + format(value)}
                onClick={() => select(length - i - 1)}
                className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-lg text-xs hover:bg-teal-50"
              >
                <motion.span
                  animate={{
                    height: Number.isFinite(value)
                      ? Math.max(2, (105 * value) / max)
                      : 0,
                  }}
                  className={
                    "w-full max-w-12 rounded-t-md " +
                    (idx === i ? "bg-teal-800" : "bg-teal-300")
                  }
                />
                {!Number.isFinite(value) && "?"}
                <span>{length === 12 ? label[0] : label}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-neutral-600">
            Monthly commitments at current exchange rates. Unchanged months
            carry forward. ? means no record or missing rate.
          </p>
        </>
      )}
    </details>
  );
}
