import { useState } from "react";
import { CalendarDays, CalendarRange } from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import { demo } from "@/constants/demo";
import { money } from "@/utils/billing";
import { Brand } from "./Brand";

const plans = demo(new Date(2026, 0, 1));
export function RenewalPreview() {
  const [days, setDays] = useState(7);
  const bills = plans.filter((plan) => Number(plan.date.slice(-2)) - 1 <= days);
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Sample upcoming renewals"
        className="mx-auto max-w-4xl rounded-[26px] border border-[#1b3331]/15 bg-[#d5f3ec] bg-[url(./grain.svg)] px-5 py-5 shadow-[0_14px_40px_-25px_#243130aa] sm:px-8 sm:py-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-neutral-600">
              Upcoming renewals
            </p>
            <div aria-live="polite" className="mt-1 flex items-baseline gap-2">
              <motion.b
                key={days}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                className="text-3xl font-semibold tracking-tight tabular-nums"
              >
                {money(bills.reduce((sum, p) => sum + p.price, 0))}
              </motion.b>
              <span className="text-sm text-neutral-600">in {days} days</span>
            </div>
          </div>
          <div className="flex rounded-full bg-[#b5e2d9] bg-[url(./grain.svg)] p-1">
            {[7, 14].map((n) => {
              const Icon = n === 7 ? CalendarDays : CalendarRange;
              return (
                <button
                  key={n}
                  aria-pressed={n === days}
                  onClick={() => setDays(n)}
                  className="relative flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
                >
                  {days === n && (
                    <motion.span
                      layoutId="period"
                      className="absolute inset-0 rounded-full bg-white bg-[url(./grain.svg)] shadow-sm"
                    />
                  )}
                  <Icon size={16} className="relative" />
                  <span className="relative">{n} days</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-5 grid gap-x-7 border-t border-dashed border-teal-900/25 sm:grid-cols-3">
          {bills.map((plan) => {
            const day = Number(plan.date.slice(-2)) - 1;
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3 pt-5"
              >
                <Brand name={plan.name} />
                <div>
                  <b className="text-sm">{plan.name}</b>
                  <p className="text-xs text-neutral-600">
                    {day === 1 ? "Tomorrow" : "In " + day + " days"}
                  </p>
                </div>
                <span className="ml-auto text-sm font-semibold tabular-nums">
                  {money(plan.price)}
                </span>
              </motion.div>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}
