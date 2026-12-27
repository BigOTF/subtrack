import { Breakdown } from "./Breakdown";
import { WalletCards } from "lucide-react";
import type { Plan } from "@/types/subscription";
import { total, money } from "@/utils/billing";
import { useDashboard } from "@/hooks/useDashboard";
import { motion, useReducedMotion } from "framer-motion";

function Gauge({ percent }: { percent: number }) {
  const reduced = useReducedMotion();
  return (
    <div className="relative size-24 shrink-0 sm:size-36">
      <svg aria-hidden viewBox="0 0 120 120" className="size-full">
        {Array.from({ length: 60 }, (_, i) => (
          <motion.line
            key={i}
            transform={`rotate(${i * 6},60,60)`}
            x1="60"
            y1="4"
            x2="60"
            y2={i % 5 === 0 ? 18 : 14}
            strokeWidth="2.6"
            strokeLinecap="round"
            initial={false}
            animate={{
              stroke:
                i < percent * 0.6
                  ? percent > 100
                    ? "#ffc28f"
                    : "#99f3d9"
                  : "#42716b",
            }}
            transition={{ duration: reduced ? 0 : 0.2 }}
          />
        ))}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <b className="text-lg tracking-tight sm:text-2xl">
          {percent > 999 ? ">999" : percent}%
        </b>
        <span className="text-[10px] text-teal-100 sm:text-xs">of budget</span>
      </div>
    </div>
  );
}
export function Summary({ active, count }: { active: Plan[]; count: number }) {
  const { budget = 200, currency = "USD" } = useDashboard();
  const spent = total(active);
  const over = spent > budget;
  const amount = money(spent, currency);
  return (
    <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <section className="min-w-0 rounded-3xl bg-[#063d37] bg-[url(./grain.svg)] p-5 text-white sm:px-8 sm:py-6">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-medium text-teal-50">
              <WalletCards size={18} />
              Monthly spend
            </p>
            <div
              className={
                "my-2 font-bold tracking-[-.055em] break-all " +
                (amount.length > 9
                  ? "text-xl sm:text-4xl"
                  : "text-3xl sm:text-6xl")
              }
            >
              {amount}
            </div>
            <p
              className={
                "text-xs font-medium sm:text-sm " +
                (over ? "text-orange-200" : "text-teal-200")
              }
            >
              {money(Math.abs(budget - spent), currency)}{" "}
              {over ? "over budget" : "left this month"}
            </p>
          </div>
          <Gauge percent={Math.round((100 * spent) / budget)} />
        </div>
        <div className="mt-5 flex flex-wrap justify-between gap-4 border-t border-white/20 pt-4 text-xs text-teal-100 sm:text-sm">
          {[
            ["Annual estimate", money(spent * 12, currency)],
            ["Monthly budget", money(budget, currency)],
            ["Active plans", count],
          ].map(([label, value]) => (
            <div key={label}>
              {label}
              <b className="mt-1 block text-base text-white sm:text-lg">
                {value}
              </b>
            </div>
          ))}
        </div>
      </section>
      <Breakdown plans={active} />
    </div>
  );
}
