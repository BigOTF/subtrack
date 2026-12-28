import { useState, useEffect } from "react";
import { money } from "@/utils/billing";
export function RateImpact({
  rate,
  date,
  usd,
}: {
  rate: number;
  date: string;
  usd: number;
}) {
  const [previous, set] = useState<{ date: string; rate: number }>();
  const [shift, change] = useState(5);
  useEffect(() => {
    try {
      const key = "subtrack.usd-ngn";
      const last = JSON.parse(localStorage.getItem(key) ?? "null");
      const prior = last?.date === date ? last.previous : last;
      if (prior?.date < date && Number.isFinite(prior.rate)) set(prior);
      if (!last || last.date < date)
        localStorage.setItem(
          key,
          JSON.stringify({
            date,
            rate,
            previous: last ? { rate: last.rate, date: last.date } : null,
          }),
        );
    } catch {}
  }, [rate, date]);
  const delta = (usd * rate * shift) / 100;
  return (
    <details className="mt-3">
      <summary className="cursor-pointer font-semibold">
        Dollar impact &middot; {money(usd * rate, "NGN")} / month
      </summary>
      {previous && (
        <p className="mt-2">
          {money((rate - previous.rate) * usd, "NGN")} change since{" "}
          {previous.date} for the same USD plans.
        </p>
      )}
      <div className="flex flex-wrap gap-2 my-3">
        {[-10, -5, 5, 10].map((n) => (
          <button
            key={n}
            onClick={() => change(n)}
            className={
              "px-3 py-1 rounded-full border " +
              (shift === n ? "bg-teal-800 text-white" : "")
            }
          >
            {n > 0 ? "+" : ""}
            {n}%
          </button>
        ))}
      </div>
      <p aria-live="polite">
        If USD/NGN moves to {money(rate * (1 + shift / 100), "NGN")}, your
        dollar plans would cost {money(usd * rate + delta, "NGN")} per month (
        {money(Math.abs(delta), "NGN")} {delta > 0 ? "more" : "less"}).
      </p>
    </details>
  );
}
