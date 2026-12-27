import { Bell, Check } from "lucide-react";
import { motion } from "framer-motion";
import type { Profile } from "./Settings";
type Preference = Profile["reminder"];
export function ReminderFields({
  email,
  status,
  value,
  change,
}: {
  email: string;
  status: string;
  value: Preference;
  change: (v: Preference) => void;
}) {
  const local =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos";
  return (
    <section className="grid gap-3 border-y border-black/10 py-4">
      <button
        type="button"
        role="switch"
        aria-checked={!!value}
        disabled={!!status && !value}
        onClick={() => change(value ? undefined : { days: 3, zone: local })}
        className="flex items-center gap-2 text-left font-semibold disabled:opacity-60"
      >
        <Bell size={18} />
        Renewal emails
        <span
          className={
            "ml-auto flex w-12 rounded-full p-1 " +
            (value ? "justify-end bg-teal-800" : "bg-neutral-300")
          }
        >
          <motion.span
            layout
            className="grid size-5 place-items-center rounded-full bg-white"
          >
            {value && <Check size={14} />}
          </motion.span>
        </span>
      </button>
      <p className="break-words text-sm text-neutral-600">
        {status || "Get one reminder per renewal at " + email + "."}
      </p>
      {value && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid gap-2 text-sm"
        >
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-neutral-100 p-1">
            {([1, 3, 7] as const).map((days) => (
              <motion.button
                type="button"
                key={days}
                whileTap={{ scale: 0.97 }}
                aria-pressed={value.days === days}
                className="rounded-lg py-2 font-semibold aria-pressed:bg-teal-900 aria-pressed:text-white"
                onClick={() => change({ ...value, days })}
              >
                {days} day{days === 1 ? "" : "s"} before
              </motion.button>
            ))}
          </div>
          <p>Daily check at 08:00 UTC. Dates use {value.zone}.</p>
          {local !== value.zone && (
            <button
              type="button"
              className="text-left text-teal-800 underline"
              onClick={() => change({ ...value, zone: local })}
            >
              Use {local} instead
            </button>
          )}
        </motion.div>
      )}
    </section>
  );
}
