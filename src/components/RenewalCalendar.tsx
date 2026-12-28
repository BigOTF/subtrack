import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, List } from "lucide-react";
import { motion } from "framer-motion";
import { useDashboard } from "@/hooks/useDashboard";
import {
  renewal,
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
  const today = new Date();
  const next = plans
    .filter((p) => !p.paused)
    .map((plan) => ({ plan, date: renewal(plan, today) }))
    .sort((a, b) => +a.date - +b.date)[0];
  const [selected, select] = useState(() => next?.date ?? today);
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
  const peak = Math.max(0.01, ...forecast.map((f) => f.amount));
  const monthName = start.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const card =
    "min-w-0 rounded-3xl border border-teal-950/10 bg-white shadow-sm shadow-slate-900/5 p-5 sm:p-6";
  return (
    <section className="grid items-start gap-5 lg:grid-cols-[minmax(340px,0.85fr)_1.45fr]">
      <div className={card}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight">{monthName}</h2>
          <div className="flex items-center text-teal-900 [&_button]:rounded-full [&_button]:p-1.5 [&_button:hover]:bg-teal-50">
            <button aria-label="Previous month" onClick={() => move(-1)}>
              <ChevronLeft size={18} />
            </button>
            <button
              className="text-sm font-semibold"
              onClick={() => {
                select(today);
                filter(true);
              }}
            >
              Today
            </button>
            <button aria-label="Next month" onClick={() => move(1)}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <motion.div
          key={monthName}
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          className="mt-5 grid grid-cols-7 gap-y-1 text-center text-sm"
        >
          {"Mo Tu We Th Fr Sa Su".split(" ").map((d) => (
            <span className="mb-2 text-neutral-500" key={d}>
              {d}
            </span>
          ))}
          {Array.from({ length: days }, (_, i) => {
            const date = new Date(y, m, i + 1),
              items = bills.filter((b) => b.day === i + 1);
            const current = filtered && i + 1 === selected.getDate();
            return (
              <motion.button
                key={i}
                style={{
                  gridColumnStart: i
                    ? undefined
                    : ((start.getDay() + 6) % 7) + 1,
                }}
                aria-label={dayKey(date) + ", " + items.length + " scheduled"}
                aria-pressed={current}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  select(date);
                  filter(!current);
                }}
                className={
                  "relative mx-auto grid size-9 place-items-center rounded-full sm:size-10 " +
                  (current
                    ? "bg-teal-900 text-white"
                    : items.length
                      ? "bg-teal-100 font-bold text-teal-950"
                      : "hover:bg-neutral-100") +
                  (dayKey(date) === dayKey(today)
                    ? " ring-1 ring-inset ring-teal-600"
                    : "")
                }
              >
                {i + 1}
                {items.length > 0 && (
                  <span className="absolute bottom-1 size-1 rounded-full bg-current" />
                )}
              </motion.button>
            );
          })}
        </motion.div>
        <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-4 text-sm">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-teal-200" />
            Payment due
          </span>
          <button
            className="font-semibold text-teal-800 disabled:text-neutral-500"
            disabled={!filtered}
            onClick={() => filter(false)}
          >
            All dates
          </button>
        </div>
      </div>
      <div className="grid min-w-0 gap-5">
        {next && (
          <button
            className="flex flex-wrap items-center gap-4 rounded-3xl bg-[#c9efe2] bg-[url(./grain.svg)] p-5 text-left text-teal-950 hover:bg-[#baebda] sm:p-6"
            onClick={() => {
              select(next.date);
              filter(true);
            }}
          >
            <Brand custom={next.plan.logo} name={next.plan.name} />
            <span className="min-w-0">
              <span className="text-sm font-medium">
                Next payment &middot;{" "}
                {next.date.toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <b className="block truncate text-xl">{next.plan.name}</b>
            </span>
            <b className="ml-auto text-2xl tracking-tight">
              {money(next.plan.price, next.plan.currency)}
            </b>
            <ChevronRight size={18} />
          </button>
        )}
        <aside className={card}>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <h3 className="text-xl font-bold tracking-tight">
              {filtered
                ? selected.toLocaleDateString("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "short",
                  })
                : "Payments in " +
                  start.toLocaleDateString("en-US", { month: "long" })}
            </h3>
            {complete && !filtered && (
              <b className="text-teal-800">{money(scheduled, currency)}</b>
            )}
          </div>
          {!due.length && (
            <p className="text-neutral-600">
              No payments scheduled {filtered ? "on this date" : "this month"}.
              {filtered && (
                <button
                  className="ml-2 font-semibold text-teal-800"
                  onClick={() => filter(false)}
                >
                  View month
                </button>
              )}
            </p>
          )}
          {due.map(({ plan, day }) => (
            <button
              key={plan.id}
              onClick={() => open(plan)}
              className="flex w-full flex-wrap items-center gap-3 border-t border-black/10 py-3 text-left last:pb-0 hover:text-teal-800"
            >
              <span className="w-6 text-center font-semibold tabular-nums text-neutral-500">
                {day}
              </span>
              <Brand custom={plan.logo} name={plan.name} />
              <span className="min-w-0 flex-1 truncate font-semibold">
                {plan.name}
                <span className="block text-sm font-normal text-neutral-500">
                  {plan.annual ? "Yearly" : "Monthly"}
                </span>
              </span>
              <b className="tabular-nums">{money(plan.price, plan.currency)}</b>
              <ChevronRight size={16} />
            </button>
          ))}
        </aside>
        {complete && (
          <section className={card}>
            <h3 className="font-bold">Projected cash flow</h3>
            <div className="mt-4 grid grid-cols-6 gap-1 sm:gap-3">
              {forecast.map(({ month, amount }, i) => {
                const name = month.toLocaleDateString("en-US", {
                  month: "short",
                });
                return (
                  <button
                    key={i}
                    title={money(amount, currency)}
                    aria-label={name + " " + money(amount, currency)}
                    onClick={() => move(i)}
                    className="group flex min-w-0 flex-col items-center gap-1 text-xs"
                  >
                    <span className="text-neutral-600">
                      {amount.toLocaleString("en-US", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      })}
                    </span>
                    <span className="flex h-14 w-full items-end">
                      <motion.span
                        animate={{ height: (100 * amount) / peak + "%" }}
                        className={
                          "mx-auto w-3/4 rounded-t-md group-hover:bg-teal-600 " +
                          (i ? "bg-teal-200" : "bg-teal-900")
                        }
                      />
                    </span>
                    <span className="w-full border-t border-black/10 pt-2 font-semibold">
                      {name}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-sm text-neutral-600">
              Monthly average {money(average, currency)}
              {budget > 0 && <> &middot; Budget {money(budget, currency)}</>}
            </p>
          </section>
        )}
      </div>
    </section>
  );
}
