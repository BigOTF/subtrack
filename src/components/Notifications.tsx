import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useDashboard } from "@/hooks/useDashboard";
import { dayKey, money, renewal } from "@/utils/billing";
export function Notifications({
  now,
  current,
}: {
  now: Date;
  current?: number;
}) {
  const {
    payments = [],
    notificationSlot,
    plans,
    budget,
    currency,
    open,
    settings,
  } = useDashboard();
  const active = plans.filter((p) => !p.paused);
  const seen = new Set<string>();
  const end = new Date(now);
  end.setDate(now.getDate() + 7);
  const alerts = active.flatMap((p) => {
    const key = p.name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    const duplicate = key && seen.has(key);
    seen.add(key);
    const due = dayKey(renewal(p, now));
    const messages = [];
    if (duplicate) messages.push("Possible duplicate");
    if (
      due <= dayKey(end) &&
      !payments.some((r) => r.planId === p.id && r.due === due)
    )
      messages.push(
        (p.trial && due === p.date ? "Trial ends" : "Renews") + " " + due,
      );
    return messages.map((label) => ({ label, p }));
  });
  const high = !!budget && current !== undefined && current >= budget * 0.8;
  const [expanded, expand] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!expanded) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) expand(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        expand(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);
  const count = alerts.length + Number(high);
  if (!notificationSlot) return null;
  return createPortal(
    <div
      className="relative"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) expand(false);
      }}
    >
      <button
        ref={trigger}
        aria-label={"Notifications " + (count > 99 ? "99+" : count)}
        aria-expanded={expanded}
        onClick={() => expand(!expanded)}
        className="relative grid size-9 place-items-center rounded-full text-white group-data-[light=true]/shell:text-slate-900"
      >
        <Bell size={19} />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-[#97efd3] px-1 text-[10px] font-bold leading-4 text-teal-950">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute -right-24 top-12 z-40 w-[min(22rem,88vw)] rounded-2xl border border-black/10 bg-white p-4 text-sm shadow-xl"
          >
            <h2 className="mb-2 text-lg font-semibold">Notifications</h2>
            <div className="max-h-[55dvh] overflow-auto overscroll-contain [scrollbar-width:none]">
              {high && (
                <button
                  onClick={() => {
                    expand(false);
                    settings?.();
                  }}
                  className="block w-full rounded-xl bg-amber-50 p-3 text-left text-amber-950"
                >
                  <b>Budget {Math.round((100 * current) / budget)}% used</b>
                  <br />
                  {money(current, currency)} of {money(budget, currency)}
                </button>
              )}
              {alerts.map(({ label, p }) => (
                <button
                  key={p.id + label}
                  onClick={() => {
                    expand(false);
                    open(p);
                  }}
                  className="flex w-full flex-col border-b border-slate-100 py-3 text-left last:border-0"
                >
                  <b className="max-w-full truncate">{p.name}</b>
                  <span className="text-slate-600">{label}</span>
                </button>
              ))}
              {count === 0 && (
                <p className="py-3 text-slate-600">
                  No alerts or renewals in the next seven days.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    notificationSlot,
  );
}
