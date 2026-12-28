import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  YAxis,
} from "recharts";
import { money } from "@/utils/billing";
import type { Currency } from "@/types/subscription";
type Point = { date: Date; value: number };
export function MonthlyChart({
  points,
  currency,
  index,
  choose,
}: {
  points: Point[];
  currency: Currency;
  index: number;
  choose: (i: number) => void;
}) {
  const data = points.map(({ date, value }, i) => ({
    label: date.toLocaleString("en", { month: "short" }),
    amount: Number.isFinite(value) ? value : null,
    fill: i === index ? "#07574e" : "#82dfc6",
  }));
  const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  return (
    <div className="relative mt-5 h-48 min-w-0">
      <div aria-hidden className="absolute inset-x-0 top-0 bottom-8">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={data}
            margin={{ top: 10, left: 0, right: 0, bottom: 0 }}
            accessibilityLayer={false}
          >
            <CartesianGrid
              vertical={false}
              stroke="#dfebe8"
              strokeDasharray="4 4"
            />
            <YAxis
              width={48}
              tickCount={5}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#536661", fontSize: 11 }}
              tickFormatter={(n) => compact.format(n)}
              domain={[0, (max: number) => Math.max(1, max * 1.08)]}
            />
            <Bar
              dataKey="amount"
              radius={[7, 7, 0, 0]}
              maxBarSize={56}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="absolute inset-y-0 left-12 right-0 flex">
        {data.map(({ label, amount }, i) => (
          <button
            key={i}
            disabled={amount === null}
            onClick={() => choose(i)}
            aria-current={i === index ? "true" : undefined}
            aria-label={
              points[i].date.toLocaleString("en", {
                month: "long",
                year: "numeric",
              }) +
              " " +
              (amount === null ? "unavailable" : money(amount, currency))
            }
            className="flex min-w-0 flex-1 items-end justify-center rounded-md pb-1 text-xs text-slate-600 disabled:cursor-default disabled:text-slate-400 aria-current:font-bold aria-current:text-teal-900"
          >
            <span
              className={data.length > 6 && i % 2 === 0 ? "max-sm:sr-only" : ""}
            >
              {label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
