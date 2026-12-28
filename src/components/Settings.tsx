import { EmailVerification } from "./EmailVerification";
import { ReminderFields } from "./ReminderFields";
import { type Currency } from "@/types/subscription";

import { ActionSpinner, ActionMessage } from "./ActionFeedback";
import { Modal } from "./Modal";
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Check, RotateCcw } from "lucide-react";
import { ProfileFields } from "./ProfileFields";
export type Profile = {
  payments?: import("@/types/subscription").Payment[];
  timeline?: import("@/types/subscription").Snapshot[];
  currency?: Currency;

  name: string;
  budget: number;
  reports?: boolean;
  reduce?: boolean;
  reminder?: { days: 1 | 3 | 7; zone: string };
};
export function Settings({
  email,
  needsVerification,
  reminderStatus,
  profile,
  save,
  busy = false,
  error = "",
  close,
  reset,
}: {
  email: string;
  needsVerification?: boolean;
  reminderStatus: string;
  profile: Profile;
  save: (p: Profile) => void;
  busy?: boolean;
  error?: string;
  close: () => void;
  reset?: () => void;
}) {
  const original = profile.currency ?? "USD";
  const [currency, change] = useState(original);

  const [reduce, set] = useState(!!profile.reduce);
  const [reminder, update] = useState(profile.reminder);
  const [confirm, ask] = useState(false);
  return (
    <Modal busy={busy} label="Workspace settings" close={close}>
      <form
        className="grid grid-cols-1 gap-5 p-5 sm:p-7"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          save({
            ...profile,
            reports: data.has("reports"),
            currency,
            name: profile.name,
            budget: Number(data.get("budget")),
            reduce,
            reminder,
          });
        }}
      >
        <h2 className="sticky top-0 z-10 flex items-center justify-between bg-white bg-[url(./grain.svg)] py-2 text-2xl font-semibold tracking-tight">
          {reset ? "Demo" : "Personal"} settings
          <button aria-label="Close" type="button" onClick={close}>
            <X />
          </button>
        </h2>
        <ProfileFields
          name={profile.name}
          currency={currency}
          change={change}
          budget={currency === original ? profile.budget : ""}
        />
        <p className="text-sm text-neutral-600">
          Foreign bills use published CBN exchange rates automatically. Your
          original prices stay unchanged.
        </p>
        <ReminderFields
          email={email}
          status={reminderStatus}
          value={reminder}
          change={update}
        />
        <label className="flex items-center justify-between gap-3 text-sm">
          <span>
            <b className="block text-base">Monthly spending email</b>First of
            each month, by billing currency.
          </span>
          <input
            type="checkbox"
            className="size-5 accent-teal-700"
            name="reports"
            disabled={!!reminderStatus && !profile.reports}
            defaultChecked={profile.reports}
          />
        </label>
        {needsVerification && <EmailVerification email={email} />}
        <button
          role="switch"
          type="button"
          aria-checked={reduce}
          className="flex items-center justify-between text-base font-semibold"
          onClick={() => set(!reduce)}
        >
          Reduce dashboard motion
          <span
            className={
              "flex w-12 rounded-full p-1 " +
              (reduce ? "justify-end bg-[#016e61]" : "bg-neutral-300")
            }
          >
            <motion.span
              layout
              className="grid size-5 place-items-center rounded-full bg-white bg-[url(./grain.svg)]"
            >
              {reduce && <Check size={14} />}
            </motion.span>
          </span>
        </button>
        <ActionMessage message={error} />
        <button
          aria-busy={busy}
          className="rounded-xl bg-[#0d0e0e] bg-[url(./grain.svg)] p-3 font-semibold text-white"
        >
          {busy && <ActionSpinner />} Save settings
        </button>
        {reset && (
          <div className="border-t border-neutral-200 pt-4 text-base">
            {confirm && (
              <p className="mb-3">
                Replace all demo entries, including edits, with sample
                subscriptions? Your personal workspace will stay intact.
              </p>
            )}
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => (confirm ? reset() : ask(true))}
                className="flex items-center gap-2 font-semibold text-red-700"
              >
                <RotateCcw size={16} />
                {confirm ? "Confirm reset" : "Reset demo"}
              </button>
              {confirm && (
                <button type="button" onClick={() => ask(false)}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
