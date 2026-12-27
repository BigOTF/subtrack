import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, List } from "lucide-react";
import { motion } from "framer-motion";
import { useDashboard } from "@/hooks/useDashboard";
import { chargesInMonth, dayKey, money } from "@/utils/billing";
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
export function RenewalCalendar() {
  const { plans, open } = useDashboard();
  const [selected, select] = useState(() => new Date());
  const y = selected.getFullYear(),
    m = selected.getMonth();
  const start = new Date(y, m, 1);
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
