import { monthly, total, money } from "@/utils/billing";
import type { Plan } from "@/types/subscription";

export function Breakdown({ plans }: { plans: Plan[] }) {
  const groups = new Map<string, number>();
  plans.forEach((p) =>
    groups.set(p.category, (groups.get(p.category) || 0) + monthly(p)),
  );
  const entries = [...groups].sort((a, b) => b[1] - a[1]);
  const rows = entries.slice(0, 3);
  if (entries.length > 3)
    rows.push(["Others", entries.slice(3).reduce((s, [, n]) => s + n, 0)]);
  const colors = ["#086a60", "#73c6b7", "#e6ae63", "#aba5d9"];
  let offset = 0;
  return (
    <section className="flex flex-col rounded-3xl border border-black/7 bg-white bg-[url(./grain.svg)] p-6">
      <h2 className="text-xl font-semibold tracking-tight">
        Spending by category
      </h2>
      <div className="my-6 flex flex-1 items-center gap-4 max-[430px]:flex-col">
        <div className="relative w-[40%] max-w-39">
          <svg viewBox="0 0 100 100" className="-rotate-90">
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke="#ebeeee"
              strokeWidth="12"
            />
            {rows.map(([, n], i) => {
              const start = offset;
              offset += (100 * n) / total(plans);
              return (
                <circle
                  key={i}
                  cx="50"
                  cy="50"
                  r="43"
                  stroke={colors[i]}
                  strokeWidth="13"
                  fill="none"
                  pathLength="100"

                  strokeDasharray={Math.max(0, offset - start - 0.5) + " 100"}
                  strokeDashoffset={-start}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center text-sm text-neutral-600">
            <b className="text-2xl text-neutral-900">{plans.length}</b>Included
          </div>
        </div>
        <div className="min-w-0 w-full flex-1 space-y-3">
          {rows.map(([label, n], i) => (
            <div key={i} className="flex items-center gap-2 text-base">
              <svg width="10" height="10" className="shrink-0">
                <circle cx="5" cy="5" r="5" fill={colors[i]} />
              </svg>
              <span className="break-all">{label}</span>
              <b className="ml-auto">{money(n, plans[0]?.currency)}</b>
            </div>
          ))}
        </div>
      </div>
      {entries.length > 0 && (
        <div className="flex items-center justify-between gap-4 border-t border-black/10 pt-4">
          <span className="text-neutral-600">Largest category</span>
          <b className="truncate text-teal-900">
            {entries[0][0]} &middot;{" "}
            {Math.round((entries[0][1] * 100) / total(plans))}%
          </b>
        </div>
      )}
    </section>
  );
}
