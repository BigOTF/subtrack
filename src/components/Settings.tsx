import { type Currency } from "@/types/subscription";

import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X, Check, RotateCcw } from "lucide-react";
import { ProfileFields } from "./ProfileFields";
export type Profile = {
  currency?: Currency;

  name: string;
  budget: number;
  reduce?: boolean;
};
export function Settings({
  profile,
  save,
  close,
  reset,
}: {
  profile: Profile;
  save: (p: Profile) => void;
  close: () => void;
  reset?: () => void;
}) {
  const original = profile.currency ?? "USD";
  const [currency, change] = useState(original);
  const ref = useRef<HTMLDialogElement>(null);
  const [reduce, set] = useState(!!profile.reduce);
  const [confirm, ask] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label="Workspace settings"
      className="m-auto bg-white bg-[url(./grain.svg)] text-neutral-900 w-[min(92vw,440px)] rounded-3xl p-7 backdrop:bg-neutral-950/35"
      ref={ref}
      onCancel={close}
    >
      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          save({
            currency,
            name: String(data.get("name")).trim(),
            budget: Number(data.get("budget")),
            reduce,
          });
        }}
      >
        <h2 className="flex justify-between text-xl font-bold">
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
        <button className="rounded-xl bg-[#0d0e0e] bg-[url(./grain.svg)] p-3 font-semibold text-white">
          Save settings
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
    </dialog>
  );
}
