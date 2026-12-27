import { currencies, type Currency, type Rates } from "@/types/subscription";
import { dayKey } from "@/utils/billing";
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X, Check, RotateCcw } from "lucide-react";
import { ProfileFields } from "./ProfileFields";
export type Profile = {
  currency?: Currency;
  rates?: Rates;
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
          const rates: Rates = {};
          for (const c of currencies) {
            const n = Number(data.get("rate" + c));
            if (n > 0) {
              const old =
                currency === original ? profile.rates?.[c] : undefined;
              rates[c] =
                old?.value === n ? old : { value: n, date: dayKey(new Date()) };
            }
          }
          save({
            currency,
            rates,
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
        <details key={currency} className="text-base">
          <summary className="cursor-pointer font-semibold">
            Exchange rates (optional)
          </summary>
          <p className="my-2 text-sm">
            Enter how much one unit costs in {currency}. Blank rates leave those
            plans out of totals.
          </p>
          {currencies
            .filter((c) => c !== currency)
            .map((c) => {
              const rate =
                currency === original ? profile.rates?.[c] : undefined;
              return (
                <label key={c} className="mt-2 flex items-center gap-2">
                  <span className="w-20">1 {c} =</span>
                  <input
                    aria-label={c + " to " + currency}
                    className="w-28 rounded-lg border border-neutral-300 p-2"
                    type="number"
                    name={"rate" + c}
                    min="0.00000001"
                    step="any"
                    max="10000000"
                    defaultValue={rate?.value}
                  />
                  {currency}
                  {rate && <small>{rate.date}</small>}
                </label>
              );
            })}
        </details>
        {currency !== original && (
          <p className="text-sm">
            Enter a new budget and rates for {currency}. Existing plans keep
            their billing currency.
          </p>
        )}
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
