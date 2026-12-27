import { motion } from "framer-motion";
import { RotateCcw, TrendingDown } from "lucide-react";
import { useDashboard } from "@/hooks/useDashboard";
import { money } from "@/utils/billing";
export function SavingsPanel({
  amount,
  current,
  count,
  clear,
}: {
  amount: number;
  current: number;
  count: number;
  clear: () => void;
}) {
  const { currency = "USD", budget = 200 } = useDashboard();
  const remaining = Math.max(0, current - amount);
  const fraction = current ? Math.min(1, amount / current) : 0;
  return (
    <section className="grid overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm md:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col justify-center bg-[#d5f4e9] bg-[url(./grain.svg)] p-6 text-[#093f36] sm:p-8">
        <h2 className="flex items-center gap-2 font-semibold">
          <TrendingDown size={20} />
          Potential savings
        </h2>
        <motion.p
          aria-live="polite"
          key={amount}
          initial={{ opacity: 0.6, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-3 break-words text-3xl font-bold tracking-tight tabular-nums lg:text-[clamp(2rem,3.4vw,3.25rem)] lg:leading-tight"
        >
          {money(amount, currency)}{" "}
          <span className="inline-block text-base font-medium tracking-normal">
            / month
          </span>
        </motion.p>
        <p className="font-semibold">
          {money(amount * 12, currency)} saved per year
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-teal-900">
          <p>
            {count
              ? "Preview only. Your subscriptions stay active."
              : "Choose plans below to estimate your savings."}
          </p>
          <button
            disabled={!count}
            onClick={clear}
            className="flex items-center gap-1 font-semibold underline underline-offset-4 disabled:opacity-50"
          >
            <RotateCcw size={14} />
            Clear selection
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-5 p-6 sm:gap-8 sm:p-8">
        <div className="relative grid size-32 shrink-0 place-items-center lg:size-40">
          <svg
            className="absolute inset-0 size-full -rotate-90"
            viewBox="0 0 100 100"
            fill="none"
            strokeWidth="8"
            aria-hidden
          >
            <circle cx="50" cy="50" r="44" stroke="#e4efeb" />
            <motion.circle
              cx="50"
              cy="50"
              r="44"
              stroke="#087768"
              strokeLinecap="round"
              strokeDasharray="276.46"
              initial={false}
              animate={{
                strokeDashoffset: 276.46 * (1 - fraction),
                opacity: fraction ? 1 : 0,
              }}
            />
          </svg>
          <div className="text-center">
            <b className="block text-3xl tracking-tight text-teal-900">
              {Math.round(fraction * 100)}%
            </b>
            <span className="text-sm text-slate-600">saved</span>
          </div>
        </div>
        <div className="min-w-[11rem] flex-1 space-y-3">
          <h3 className="text-lg font-semibold">Monthly spending</h3>
          <p className="flex flex-wrap justify-between gap-1 text-slate-600">
            Current{" "}
            <span className="font-semibold tabular-nums">
              {money(current, currency)}
            </span>
          </p>
          <p className="border-t border-slate-200 pt-3 text-sm text-slate-600">
            <strong className="block text-2xl tracking-tight text-slate-950 tabular-nums">
              {money(remaining, currency)}
            </strong>{" "}
            remaining per month
          </p>
          {budget > 0 && (
            <p className="flex flex-wrap justify-between gap-1 text-sm text-slate-600">
              Budget usage{" "}
              <b className="text-teal-800">
                {Math.round((100 * current) / budget)}% &rarr;{" "}
                {Math.round((100 * remaining) / budget)}%
              </b>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
