import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  YAxis,
} from "recharts";
import { money } from "@/utils/billing";
import type { Currency } from "@/types/subscription";
type Point = { date: Date; value: number; paid?: number };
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
  const data = points.map(({ date, value, paid }, i) => ({
    fillOpacity: i === index ? 1 : 0.65,
    label: date.toLocaleString("en", { month: "short" }),
    paid: paid !== undefined && Number.isFinite(paid) ? paid : null,
    amount: Number.isFinite(value) ? value : null,
  }));
  const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  return (
    <div
      role="group"
      aria-label="Select month"
      className="relative mt-5 h-48 min-w-0"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 bottom-8">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={data}
            barGap={2}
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
              domain={[0, "auto"]}
            />
            <Bar
              dataKey="amount"
              fill="#07574e"
              radius={[7, 7, 0, 0]}
              maxBarSize={56}
              isAnimationActive={false}
            />
            {points.some((p) => p.paid !== undefined) && (
              <Bar
                dataKey="paid"
                fill="#6366c4"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
                isAnimationActive={false}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="absolute inset-y-0 left-12 right-0 flex">
        {data.map(({ label, amount, paid }, i) => (
          <button
            key={i}
            disabled={amount === null && paid === null}
            onClick={() => choose(i)}
            aria-current={i === index ? "true" : undefined}
            aria-label={
              points[i].date.toLocaleString("en", {
                month: "short",
                year: "numeric",
              }) +
              " " +
              (amount === null ? "unavailable" : money(amount, currency)) +
              (paid === null ? "" : " paid " + money(paid, currency))
            }
            className="flex min-w-0 flex-1 items-end justify-center rounded-md pb-1 text-xs text-slate-600 disabled:cursor-default disabled:text-slate-600 disabled:italic focus-visible:outline-2 focus-visible:outline-teal-800 aria-current:font-bold aria-current:text-teal-900"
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
