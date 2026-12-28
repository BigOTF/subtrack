import { useState, useRef, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Tag,
} from "lucide-react";
import { dayKey } from "@/utils/billing";
const categories = [
  "Music",
  "Entertainment",
  "Productivity",
  "Design",
  "Development",
  "Storage",
  "Education",
  "Gaming",
  "Health",
  "Internet",
  "Utilities",
  "Other",
];
export function PlanField({
  initial,
  date = false,
  dateLabel = "Billing date",
}: {
  initial: string;
  date?: boolean;
  dateLabel?: string;
}) {
  const [value, set] = useState(initial);
  const [open, toggle] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const label = date ? dateLabel : "Category";
  const Icon = date ? CalendarDays : Tag;
  const chosen = new Date(value + "T12:00:00");
  const [month, move] = useState(() => (date ? chosen : new Date()));
  const y = month.getFullYear(),
    m = month.getMonth();
  function close() {
    toggle(false);
    trigger.current?.focus();
  }
  function select(v: string) {
    set(v);
    close();
  }
  function step(n: number) {
    move(new Date(y, m + n, 1));
  }
  return (
    <div
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
        if (!date && ["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault();
          const options = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>(
              "[role=option]",
            ),
          );
          if (!open) {
            toggle(true);
            return;
          }
          const i = options.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          options[
            (i + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
              options.length
          ]?.focus();
        }
      }}
    >
      {label}
      <input
        type="hidden"
        className="hidden!"
        name={date ? "date" : "category"}
        value={value}
      />
      <button
        ref={trigger}
        type="button"
        aria-label={
          label +
          " " +
          (date
            ? chosen.toLocaleDateString("en-GB", { dateStyle: "long" })
            : value)
        }
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup={date ? "dialog" : "listbox"}
        className="mt-1 flex w-full items-center gap-3 rounded-xl border border-neutral-300 bg-white/70 p-3 aria-expanded:border-teal-700"
        onClick={() => {
          if (date) move(chosen);
          toggle(!open);
        }}
      >
        <Icon size={18} className="text-teal-800" />
        {date
          ? chosen.toLocaleDateString("en-GB", { dateStyle: "long" })
          : value}
        <ChevronDown
          size={18}
          className={
            "ml-auto transition-transform " + (open ? "rotate-180" : "")
          }
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            role={date ? "dialog" : "listbox"}
            aria-label={label + " options"}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onAnimationComplete={() => {
              if (open)
                document
                  .getElementById(id)
                  ?.scrollIntoView({ block: "nearest" });
            }}
            className="mt-2 rounded-2xl border border-teal-900/15 bg-white p-3 shadow-sm"
          >
            {date ? (
              <>
                <div className="flex items-center justify-between font-semibold">
                  <button
                    type="button"
                    disabled={y === 1900 && !m}
                    aria-label="Previous month"
                    onClick={() => step(-1)}
                    className="p-2"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  {month.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                  <button
                    type="button"
                    disabled={y === 9999 && m === 11}
                    aria-label="Next month"
                    onClick={() => step(1)}
                    className="p-2"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
                <motion.div
                  key={y * 12 + m}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-7 text-center text-sm"
                >
                  {"Mo Tu We Th Fr Sa Su".split(" ").map((d) => (
                    <span key={d} className="py-2 text-neutral-500">
                      {d}
                    </span>
                  ))}
                  {Array.from(
                    { length: new Date(y, m + 1, 0).getDate() },
                    (_, i) => {
                      const d = new Date(y, m, i + 1),
                        key = dayKey(d);
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-label={key}
                          aria-pressed={key === value}
                          style={{
                            gridColumnStart: i
                              ? undefined
                              : ((d.getDay() + 6) % 7) + 1,
                          }}
                          className="mx-auto size-9 rounded-full hover:bg-teal-50 aria-pressed:bg-teal-800 aria-pressed:text-white"
                          onClick={() => select(key)}
                        >
                          {i + 1}
                        </button>
                      );
                    },
                  )}
                </motion.div>
                <button
                  type="button"
                  className="mt-2 w-full rounded-lg bg-teal-50 py-2 font-semibold text-teal-900"
                  onClick={() => select(dayKey(new Date()))}
                >
                  Today
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-1">
                {[...new Set([...categories, initial])].map((c) => (
                  <motion.button
                    type="button"
                    key={c}
                    role="option"
                    aria-selected={value === c}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => select(c)}
                    className="flex min-w-0 items-center justify-between rounded-lg p-2 text-left text-sm hover:bg-teal-50 aria-selected:bg-teal-100"
                  >
                    <span className="truncate">{c}</span>
                    {c === value && <Check size={16} />}
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
