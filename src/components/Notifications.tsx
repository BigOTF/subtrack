import { useState } from "react";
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
  const { plans, budget, currency, open, settings } = useDashboard();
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
    if (due <= dayKey(end))
      messages.push(
        (p.trial && due === p.date ? "Trial ends" : "Renews") + " " + due,
      );
    return messages.map((label) => ({ label, p }));
  });
  const high = !!budget && current !== undefined && current >= budget * 0.8;
  const [expanded, expand] = useState(false);
  return (
    <details
      onToggle={(event) => expand(event.currentTarget.open)}
      className="rounded-2xl border border-black/10 bg-white px-5 py-3 text-sm"
    >
      <summary className="cursor-pointer font-semibold">
        <Bell size={16} className="inline mr-2" />
        Notifications ({alerts.length + Number(high)})
        {high && (
          <span className="ml-2 text-amber-700">
            Budget {Math.round((100 * current) / budget)}% used
          </span>
        )}
        {alerts.some((a) => a.label === "Possible duplicate") &&
          " - Check duplicates"}
      </summary>
      {expanded && (
        <>
          {high && (
            <button className="block py-3" onClick={settings}>
              {money(current, currency)} of {money(budget, currency)} monthly
              budget
            </button>
          )}
          {alerts.map(({ label, p }) => (
            <button
              key={p.id + label}
              onClick={() => open(p)}
              className="w-full flex flex-wrap justify-between gap-1 border-t border-neutral-200 mt-2 pt-2"
            >
              <b className="max-w-full truncate">{p.name}</b>
              {label}
            </button>
          ))}
          {!alerts.length && !high && (
            <p className="pt-3">
              No alerts or renewals in the next seven days.
            </p>
          )}
        </>
      )}
    </details>
  );
}
