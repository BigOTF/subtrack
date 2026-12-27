import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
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
  return (
    <section className="grid overflow-hidden rounded-3xl border border-teal-950/10 bg-white shadow-sm shadow-slate-900/5 md:grid-cols-[1fr_1.25fr]">
      <div className="bg-[#ccede4] bg-[url(./grain.svg)] p-6 text-teal-950 sm:p-8">
        <h2 className="font-semibold">Potential savings</h2>
        <motion.p
          key={amount}
          initial={{ opacity: 0.5, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-3 text-3xl font-bold tracking-tight lg:text-4xl"
        >
          {money(amount, currency)}{" "}
          <span className="text-lg font-medium">/ month</span>
        </motion.p>
        <p className="font-semibold text-teal-800">
          {money(amount * 12, currency)} saved per year
        </p>
        <p className="mt-5 text-sm">
          {count
            ? count + " selected. Your plans stay active."
            : "Select plans below to see how much you could save."}
        </p>
      </div>
      <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Monthly spending</h3>
          <button
            disabled={!count}
            onClick={clear}
            className="flex items-center gap-2 text-sm font-semibold text-teal-800 disabled:text-neutral-500"
          >
            <RotateCcw size={15} />
            Clear selection
          </button>
        </div>
        <div
          className="flex h-5 overflow-hidden rounded-full bg-neutral-200"
          aria-hidden
        >
          <motion.div
            className="bg-teal-900"
            animate={{ width: (100 * remaining) / (current || 1) + "%" }}
          />
          <motion.div
            className="bg-teal-300"
            animate={{ width: (100 * amount) / (current || 1) + "%" }}
          />
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <b>{money(remaining, currency)} remaining per month</b>
          <span>Current {money(current, currency)}</span>
        </div>
        {budget > 0 && (
          <p className="border-t border-black/10 pt-3 text-sm">
            Budget usage &nbsp; {Math.round((100 * current) / budget)}% &rarr;{" "}
            <b>{Math.round((100 * remaining) / budget)}%</b>
          </p>
        )}
      </div>
    </section>
  );
}
