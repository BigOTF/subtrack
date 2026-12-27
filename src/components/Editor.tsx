import { PriceSuggestions } from "./PriceSuggestions";
import { CurrencyPicker } from "./CurrencyPicker";
import type { Currency } from "@/types/subscription";
import { Brand } from "./Brand";
import { motion } from "framer-motion";
import { Check, X, Trash2, Pause, Play } from "lucide-react";
import { useRef, useLayoutEffect, useState } from "react";
import { dayKey } from "@/utils/billing";
import type { Plan } from "@/types/subscription";
export function Editor({
  defaultCurrency = "USD",
  plan,
  close,
  save,
  remove,
}: {
  defaultCurrency?: Currency;
  plan?: Plan;
  close: () => void;
  save: (p: Plan) => void;
  remove: () => void;
}) {
  const [currency, change] = useState<Currency>(
    plan ? (plan.currency ?? "USD") : defaultCurrency,
  );
  const [price, setPrice] = useState(plan?.price.toString() ?? "");
  const [suggested, mark] = useState(false);
  function clearSuggestion() {
    if (suggested) setPrice("");
    mark(false);
  }
  const [service, setService] = useState(plan?.name ?? "");
  const dialog = useRef<HTMLDialogElement>(null);
  const [annual, cycle] = useState(plan?.annual ?? false);
  const [paused, pause] = useState(plan?.paused ?? false);
  const [confirm, ask] = useState(false);
  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    modal.querySelector("input")?.focus();
    return () => modal.close();
  }, []);
  return (
    <dialog
      aria-label="Subscription details"
      ref={dialog}
      onCancel={close}
      className="m-auto bg-white bg-[url(./grain.svg)] text-neutral-900 w-[min(92vw,430px)] rounded-3xl backdrop:bg-neutral-950/35"
    >
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 gap-3 p-5 text-base [&_input]:mt-1 [&_input]:block [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-neutral-200 [&_input]:p-3 [&_button]:cursor-pointer"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          save({
            currency,
            id: plan?.id ?? crypto.randomUUID(),
            name: String(data.get("name")).trim(),
            category: String(data.get("category")).trim(),
            price: Number(data.get("price")),
            date: String(data.get("date")),
            annual,
            paused,
          });
        }}
      >
        <div className="flex justify-between text-xl font-bold">
          {plan ? "Edit" : "Add"} subscription
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <label>
          Service
          <div className="flex items-center gap-2">
            <Brand name={service} />
            <input
              onChange={(e) => {
                clearSuggestion();
                setService(e.target.value);
              }}
              required
              pattern=".*\S.*"
              aria-label="Service"
              name="name"
              maxLength={40}
              defaultValue={plan?.name}
            />
          </div>
        </label>
        <label>
          Category
          <input
            required
            pattern=".*\S.*"
            name="category"
            maxLength={30}
            defaultValue={plan?.category ?? "Other"}
          />
        </label>
        <CurrencyPicker
          label="Billing currency"
          value={currency}
          change={(c) => {
            if (c !== currency) {
              change(c);
              setPrice("");
              mark(false);
            }
          }}
        />
        <div className="flex rounded-xl bg-[#e7ebeb] bg-[url(./grain.svg)] p-1">
          {["Monthly", "Yearly"].map((label, i) => (
            <button
              type="button"
              key={label}
              className="relative flex flex-1 items-center justify-center gap-2 py-2"
              aria-pressed={annual === !!i}
              onClick={() => {
                if (annual !== !!i) {
                  clearSuggestion();
                  cycle(!!i);
                }
              }}
            >
              {annual === !!i && (
                <>
                  <motion.span
                    layoutId="cycle"
                    className="absolute inset-0 rounded-lg bg-white bg-[url(./grain.svg)] shadow-sm"
                  />
                  <Check size={16} className="relative" />
                </>
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        <label>
          Price ({currency})
          <input
            required
            type="number"
            min=".01"
            max="99999999"
            step=".01"
            name="price"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              mark(false);
            }}
          />
        </label>
        {!annual && (
          <PriceSuggestions
            name={service}
            currency={currency}
            apply={(n) => {
              setPrice(String(n));
              mark(true);
            }}
          />
        )}
        <label>
          Billing date
          <input
            required
            type="date"
            min="1900-01-01"
            max="9999-12-31"
            name="date"
            defaultValue={plan?.date ?? dayKey(new Date())}
          />
        </label>
        {plan && (
          <div className="flex justify-between">
            <button
              className="flex gap-2"
              type="button"
              aria-pressed={paused}
              onClick={() => pause(!paused)}
            >
              {paused ? (
                <>
                  <Play size={16} />
                  Resume
                </>
              ) : (
                <>
                  <Pause size={16} />
                  Pause
                </>
              )}
            </button>
            <button
              type="button"
              className="flex gap-2 text-red-700"
              onClick={() => (confirm ? remove() : ask(true))}
            >
              <Trash2 size={16} />
              {confirm ? "Confirm deletion" : "Delete"}
            </button>
          </div>
        )}
        <motion.button
          whileTap={{ scale: 0.97 }}
          className="rounded-xl bg-[#0d0e0e] bg-[url(./grain.svg)] p-3 font-semibold text-white"
        >
          Save subscription
        </motion.button>
      </motion.form>
    </dialog>
  );
}
