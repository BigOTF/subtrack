import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, List } from "lucide-react";
import { motion } from "framer-motion";
import { useDashboard } from "@/hooks/useDashboard";
import {
  cashFlow,
  convertPlans,
  chargesInMonth,
  dayKey,
  money,
} from "@/utils/billing";
import { Brand } from "./Brand";
export function RenewalSwitcher({
  calendar,
  toggle,
}: {
  calendar: boolean;
  toggle: (show: boolean) => void;
}) {
  return (
    <div className="flex w-fit rounded-2xl border border-neutral-200 bg-white p-1">
      {[List, CalendarDays].map((Icon, i) => (
        <motion.button
          key={i}
          whileTap={{ scale: 0.97 }}
          aria-pressed={calendar === !!i}
          onClick={() => toggle(!!i)}
          className={
            "flex items-center gap-2 rounded-xl px-4 py-2 font-semibold " +
            (calendar === !!i
              ? "bg-teal-100 text-teal-950"
              : "text-neutral-600")
          }
        >
          <Icon size={18} />
          {i ? "Calendar" : "List"}
        </motion.button>
      ))}
    </div>
  );
}
import type { Rates } from "@/types/subscription";
export function RenewalCalendar({
  rates,
  complete,
}: {
  rates?: Rates;
  complete: boolean;
}) {
  const { plans, open, budget = 200, currency = "USD" } = useDashboard();
  const [selected, select] = useState(() => new Date());
  const y = selected.getFullYear(),
    m = selected.getMonth();
  const start = new Date(y, m, 1);
  const { included } = convertPlans(plans, currency, rates);
  const { average, scheduled } = cashFlow(included, start);
  const bills = chargesInMonth(plans, start);
  const days = new Date(y, m + 1, 0).getDate();
  const due = bills.filter((b) => b.day === selected.getDate());
  function move(n: number) {
    select(new Date(y, m + n, 1));
  }
  return (
    <section className="rounded-3xl border border-black/10 bg-white bg-[url(./grain.svg)] p-4 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">
          {start.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="flex items-center gap-2 [&_button]:rounded-lg [&_button]:border [&_button]:border-black/10 [&_button]:p-2">
          <button aria-label="Previous month" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <button onClick={() => select(new Date())}>Today</button>
          <button aria-label="Next month" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      {complete && (
        <section className="mb-6 rounded-2xl border border-black/10 bg-white/60 p-5">
          <h3 className="text-lg font-semibold">Projected cash flow</h3>
          <p className="mb-4 text-sm text-neutral-600">
            Annual bills count in full when due and contribute one twelfth to
            the monthly average.
          </p>
          {[
            ["Monthly average", average],
            ["Scheduled charges", scheduled],
            ...(budget ? [["Monthly budget", budget]] : []),
          ].map(([label, value]) => (
            <div
              key={label}
              className="my-3 grid gap-2 sm:grid-cols-[11rem_1fr_auto] sm:items-center"
            >
              <span>{label}</span>
              <div className="h-3 overflow-hidden rounded-full bg-neutral-200">
                <motion.div
                  initial={false}
                  animate={{
                    scaleX:
                      Number(value) /
                      Math.max(0.01, budget, average, scheduled),
                  }}
                  className={
                    "h-full origin-left rounded-full " +
                    (label === "Monthly budget"
                      ? "bg-neutral-500"
                      : budget > 0 && Number(value) > budget
                        ? "bg-orange-600"
                        : "bg-teal-700")
                  }
                />
              </div>
              <b>{money(Number(value), currency)}</b>
            </div>
          ))}
          {budget > 0 && (
            <p className="text-sm font-semibold">
              {money(Math.abs(budget - scheduled), currency)}{" "}
              {scheduled > budget ? "above" : "below"} budget in scheduled
              charges
            </p>
          )}
        </section>
      )}
      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="grid grid-cols-7 gap-1 text-center sm:gap-2">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((s) => (
            <span key={s} className="mb-2 text-sm text-neutral-600">
              {s}
            </span>
          ))}
          {Array.from({ length: (start.getDay() + 6) % 7 }, (_, i) => (
            <span key={"gap" + i} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const day = i + 1,
              date = new Date(y, m, day),
              items = bills.filter((b) => b.day === day);
            const current = day === selected.getDate();
            return (
              <motion.button
                key={day}
                whileTap={{ scale: 0.95 }}
                aria-label={dayKey(date) + ", " + items.length + " scheduled"}
                aria-pressed={current}
                onClick={() => select(date)}
                className={
                  "flex min-h-14 flex-col items-center gap-1 rounded-xl py-2 font-semibold sm:min-h-20 " +
                  (current
                    ? "bg-teal-800 text-white"
                    : items.length
                      ? "bg-teal-100"
                      : "bg-black/3 hover:bg-black/5")
                }
              >
                {day}
                {items.length > 0 && (
                  <span className="hidden sm:flex -space-x-1">
                    {items.slice(0, 2).map(({ plan }) => (
                      <span key={plan.id} className="[zoom:.65]">
                        <Brand name={plan.name} />
                      </span>
                    ))}
                    {items.length > 2 && <span>+{items.length - 2}</span>}
                  </span>
                )}
                {items.length > 0 && (
                  <span className="flex gap-0.5 sm:hidden">
                    {items.slice(0, 3).map(({ plan }) => (
                      <span
                        key={plan.id}
                        className="size-1 rounded-full bg-current"
                      />
                    ))}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
        <aside className="min-w-0 rounded-2xl bg-[#ddf4ef] bg-[url(./grain.svg)] p-5">
          <h3 className="mb-4 text-xl font-bold">
            {selected.toLocaleDateString("en-US", {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </h3>
          {!due.length && <p>No payments scheduled.</p>}
          {due.map(({ plan }) => (
            <button
              className="flex w-full flex-wrap items-center gap-2 border-t border-black/10 py-3"
              key={plan.id}
              onClick={() => open(plan)}
            >
              <Brand name={plan.name} />
              <span className="truncate">{plan.name}</span>
              <b className="ml-auto">{money(plan.price, plan.currency)}</b>
            </button>
          ))}
        </aside>
      </div>
    </section>
  );
}
