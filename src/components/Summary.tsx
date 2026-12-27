import { Breakdown } from "./Breakdown";
import { motion } from "framer-motion";
import type { Plan } from "@/types/subscription";
import { total, money } from "@/utils/billing";
import { useDashboard } from "@/hooks/useDashboard";

export function Summary({ active, count }: { active: Plan[]; count: number }) {
  const { budget = 200, currency = "USD" } = useDashboard();
  const spent = total(active);
  const percent = budget ? Math.round((100 * spent) / budget) : 0;
  const amount = money(spent, currency);
  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <section className="min-w-0 overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm shadow-slate-900/5">
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-lg font-semibold tracking-tight text-neutral-700">
              Monthly spend
            </p>
            <span className="rounded-full bg-teal-100/80 px-3 py-1 text-sm font-semibold text-teal-900">
              {count} active {count === 1 ? "plan" : "plans"}
            </span>
          </div>
          <div
            className={
              "mt-3 break-all font-semibold tracking-[-.06em] " +
              (amount.length > 10
                ? "text-3xl sm:text-5xl"
                : "text-[clamp(2.4rem,6vw,4.5rem)] leading-tight")
            }
          >
            {amount}
          </div>
          {budget > 0 ? (
            <>
              <div className="mt-6 flex flex-wrap justify-between gap-2 text-base font-medium">
                <span>
                  {money(Math.abs(budget - spent), currency)}{" "}
                  {spent > budget ? "over budget" : "under budget"}
                </span>
                <span className="text-neutral-600">
                  <b>{percent}%</b> used
                </span>
              </div>
              <div
                role="meter"
                aria-label="Budget usage"
                aria-valuenow={Math.min(100, percent)}
                aria-valuetext={percent + "% used"}
                className="mt-3 flex h-4 gap-1"
              >
                {Array.from({ length: 40 }, (_, i) => (
                  <span
                    key={i}
                    className="flex-1 overflow-hidden rounded-sm bg-black/10"
                  >
                    <motion.span
                      initial={false}
                      animate={{
                        scaleX: Math.min(
                          1,
                          Math.max(0, (40 * spent) / budget - i),
                        ),
                      }}
                      className={
                        "block h-full origin-left " +
                        (spent > budget ? "bg-orange-700" : "bg-[#087868]")
                      }
                    />
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 text-neutral-600">
              Includes one twelfth of each yearly plan.
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 border-t border-teal-900/10 bg-[#ddf4ef] bg-[url(./grain.svg)] px-5 py-5 sm:px-7">
          {[
            budget
              ? ["Monthly budget", money(budget, currency)]
              : ["Display currency", currency],
            ["Annual estimate", money(spent * 12, currency)],
          ].map(([label, value]) => (
            <div
              key={label}
              className="min-w-0 text-sm font-medium text-teal-950 sm:text-base"
            >
              {label}
              <b className="mt-1 block break-all text-lg tracking-tight sm:text-2xl">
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
