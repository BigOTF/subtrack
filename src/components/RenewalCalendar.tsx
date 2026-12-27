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
  const [filtered, filter] = useState(false);
  const due = !filtered
    ? bills
    : bills.filter((b) => b.day === selected.getDate());
  function move(n: number) {
    filter(false);
    select(new Date(y, m + n, 1));
  }
  const forecast = Array.from({ length: 6 }, (_, i) => {
    const month = new Date(y, m + i, 1);
    return { month, amount: cashFlow(included, month).scheduled };
  });
  const peak = Math.max(0.01, budget, ...forecast.map((f) => f.amount));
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
          <button
            onClick={() => {
              filter(true);
              select(new Date());
            }}
          >
            Today
          </button>
          <button aria-label="Next month" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      {complete && (
        <section className="mb-7 grid items-center gap-6 rounded-2xl bg-[#e4f5ef] bg-[url(./grain.svg)] p-5 text-teal-950 md:grid-cols-[1fr_1.6fr]">
          <div>
            <h3 className="font-semibold">Projected cash flow</h3>
            <p className="mt-2 text-3xl font-bold tracking-tight">
              {money(scheduled, currency)}
            </p>
            <p className="mb-4 text-sm">Scheduled this month</p>
            <p className="text-sm">
              Monthly average &middot; {money(average, currency)}
            </p>
            {budget > 0 && (
              <p className="mt-1 text-sm font-semibold">
                {money(Math.abs(budget - scheduled), currency)}{" "}
                {scheduled > budget ? "over" : "under"} budget
              </p>
            )}
          </div>
          <div>
            <div className="relative grid h-32 grid-cols-6 gap-2 border-b border-teal-900/20">
              {budget > 0 && (
                <div
                  style={{ bottom: (100 * budget) / peak + "%" }}
                  className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-teal-950/60"
                >
                  <span className="absolute right-0 bottom-0 text-xs">
                    Budget
                  </span>
                </div>
              )}
              {forecast.map(({ month, amount }, i) => {
                const name = month.toLocaleDateString("en-US", {
                  month: "short",
                });
                return (
                  <button
                    key={i}
                    aria-label={name + " " + money(amount, currency)}
                    onClick={() => move(i)}
                    className="group relative flex items-end justify-center rounded-lg hover:bg-white/50"
                  >
                    <motion.span
                      animate={{ height: (100 * amount) / peak + "%" }}
                      className={
                        "w-3/5 max-w-14 rounded-t-lg " +
                        (i ? "bg-teal-500/50" : "bg-teal-900")
                      }
                    />
                    <span className="absolute top-full mt-2 text-sm font-medium">
                      {name}
                    </span>
                    <span
                      className={
                        "absolute top-0 z-20 hidden rounded-lg bg-teal-950 p-2 text-xs text-white group-hover:block group-focus-visible:block " +
                        (i < 3 ? "left-0" : "right-0")
                      }
                    >
                      {money(amount, currency)}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-10 text-xs">Select a month to see its payments.</p>
          </div>
        </section>
      )}
      <div className="grid items-start gap-7 lg:grid-cols-[1.35fr_1fr]">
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
            const current = filtered && day === selected.getDate();
            return (
              <motion.button
                key={day}
                whileTap={{ scale: 0.95 }}
                aria-label={dayKey(date) + ", " + items.length + " scheduled"}
                aria-pressed={current}
                onClick={() => {
                  filter(true);
                  select(date);
                }}
                className={
                  "flex h-12 flex-col items-center gap-1 rounded-xl py-2 font-semibold sm:h-16 " +
                  (current
                    ? "bg-teal-800 text-white"
                    : items.length
                      ? "bg-teal-100"
                      : "hover:bg-teal-50")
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
        <aside className="min-w-0 border-teal-900/15 lg:border-l lg:pl-6">
          <h3 className="mb-4 text-xl font-bold">
            {filtered && (
              <button
                onClick={() => filter(false)}
                className="float-right text-sm text-teal-800 underline"
              >
                All dates
              </button>
            )}
            {!filtered
              ? "Monthly agenda"
              : selected.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
          </h3>
          {!due.length && <p>No payments scheduled.</p>}
          {due.map(({ plan, day }) => (
            <button
              className="flex w-full flex-wrap items-center gap-2 border-t border-black/10 py-3"
              key={plan.id}
              onClick={() => open(plan)}
            >
              <b className="w-6 text-teal-800">{day}</b>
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
