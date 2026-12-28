import { Compare } from "./Compare";
import { money as formatPrice } from "@/utils/billing";
import { PlanField } from "./PlanField";
import { PriceSuggestions } from "./PriceSuggestions";
import { CurrencyPicker } from "./CurrencyPicker";
import {methods,type Currency} from "@/types/subscription";
import { Brand } from "./Brand";
import { motion } from "framer-motion";
import { Check, X, Trash2, Pause, Play } from "lucide-react";
import { ActionSpinner, ActionMessage } from "./ActionFeedback";
import { Modal } from "./Modal";
import { useState } from "react";
import { dayKey } from "@/utils/billing";
import type { Plan } from "@/types/subscription";
export function Editor({
  defaultCurrency = "USD",
  plan,
  busy = false,
  error = "",
  close,
  save,
  remove,
}: {
  defaultCurrency?: Currency;
  plan?: Plan;
  busy?: boolean;
  error?: string;
  close: () => void;
  save: (p: Plan) => void;
  remove: () => void;
}) {
  const [currency, change] = useState<Currency>(
    plan ? (plan.currency ?? "USD") : defaultCurrency,
  );
  const [split, divide] = useState(plan?.split ?? 1);
  const [payment, pay] = useState(plan?.payment);
  const [price, setPrice] = useState(
    plan ? String(Number((plan.price * (plan.split ?? 1)).toFixed(2))) : "",
  );
  const [suggested, mark] = useState(false);
  function clearSuggestion() {
    if (suggested) setPrice("");
    mark(false);
  }
  const [logo, setLogo] = useState(plan?.logo);
  const [logoError, logoWarn] = useState("");
  const [service, setService] = useState(plan?.name ?? "");

  const [annual, cycle] = useState(plan?.annual ?? false);
  const [paused, pause] = useState(plan?.paused ?? false);
  const [deleting, setDeleting] = useState(false);
  const [confirm, ask] = useState(false);
  return (
    <Modal busy={busy} label="Subscription details" close={close}>
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 gap-3 p-5 text-base [&_input]:mt-1 [&_input]:block [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-neutral-200 [&_input]:p-3 [&_button]:cursor-pointer"
        onSubmit={(e) => {
          e.preventDefault();
          setDeleting(false);
          const data = new FormData(e.currentTarget);
          save({
            logo,
            trial: data.has("trial"),
            currency,
            id: plan?.id ?? crypto.randomUUID(),
            name: String(data.get("name")).trim(),
            category: String(data.get("category")).trim(),
            payment,
            split,
            price: Number(data.get("price")) / split,
            date: String(data.get("date")),
            annual,
            paused,
          });
        }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-white bg-[url(./grain.svg)] py-2 text-2xl font-semibold tracking-tight">
          {plan ? "Edit" : "Add"} subscription
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <label>
          Service
          <div className="flex items-center gap-2">
            <Brand custom={logo} name={service} />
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
        <details>
          <summary className="cursor-pointer text-sm">Custom logo</summary>
          <input
            type="file"
            aria-label="Choose logo"
            accept="image/jpeg,image/png,image/webp"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              logoWarn("");
              try {
                if (
                  !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
                  f.size > 2000000
                )
                  throw Error();
                const bitmap = await createImageBitmap(f);
                const canvas = document.createElement("canvas");
                canvas.width = canvas.height = 64;
                const size = Math.min(64 / bitmap.width, 64 / bitmap.height),
                  w = bitmap.width * size,
                  h = bitmap.height * size;
                canvas
                  .getContext("2d")!
                  .drawImage(bitmap, (64 - w) / 2, (64 - h) / 2, w, h);
                bitmap.close();
                const value = canvas.toDataURL("image/webp", 0.75);
                if (
                  !value.startsWith("data:image/webp;") ||
                  value.length > 6000
                )
                  throw Error();
                setLogo(value);
              } catch {
                logoWarn("Choose a smaller PNG, JPEG or WebP under 2 MB.");
              }
            }}
          />
          {logoError && <p role="alert">{logoError}</p>}
          {logo && (
            <button type="button" onClick={() => setLogo(undefined)}>
              Remove logo
            </button>
          )}
        </details>
        <PlanField initial={plan?.category || "Other"} />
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
        <details open={!!plan?.payment || (!!plan?.split && plan.split > 1)}>
          <summary className="cursor-pointer text-sm font-medium">
            Split bill &amp; payment method
          </summary>
          <label className="block mt-3">
            People sharing the full price, including you
            <input
              type="number"
              min="1"
              max="100"
              required
              defaultValue={split}
              onChange={(e) => divide(Number(e.target.value))}
            />
          </label>
          {split > 1 && (
            <p className="text-sm my-2">
              Your share: {formatPrice(Number(price) / split, currency)}. Only
              this amount counts toward your budget.
            </p>
          )}
          <div className="flex flex-wrap gap-2 my-3">
            {methods.map(
              (method) => (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  key={method}
                  aria-pressed={payment === method}
                  className="rounded-xl px-3 py-2 text-sm border border-neutral-300 aria-pressed:bg-teal-800 aria-pressed:text-white"
                  onClick={() => pay(payment === method ? undefined : method)}
                >
                  {method}
                </motion.button>
              ),
            )}
          </div>
        </details>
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
        {!!plan?.history?.length && (
          <details>
            <summary className="cursor-pointer text-sm font-semibold">
              Price history
            </summary>
            {plan.history
              .slice()
              .reverse()
              .map((h, i) => (
                <p className="flex justify-between text-sm py-1" key={i}>
                  {h.date}
                  <b>
                    {formatPrice(h.price, h.currency)} /{" "}
                    {h.annual ? "year" : "month"}
                  </b>
                </p>
              ))}
          </details>
        )}
        <label className="flex gap-2 items-center text-sm">
          <input
            className="max-w-4 accent-teal-700"
            type="checkbox"
            name="trial"
            defaultChecked={plan?.trial}
          />
          Free trial &middot; set the first paid date below
        </label>
        <Compare
          name={service}
          currency={currency}
          price={Number(price) / (annual ? 12 : 1)}
          split={split}
        />
        <PlanField date initial={plan?.date ?? dayKey(new Date())} />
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
              onClick={() => {
                if (confirm) {
                  setDeleting(true);
                  remove();
                } else ask(true);
              }}
            >
              {busy && deleting ? <ActionSpinner /> : <Trash2 size={16} />}
              {confirm ? "Confirm deletion" : "Delete"}
            </button>
          </div>
        )}
        <ActionMessage message={error} />
        <motion.button
          aria-busy={busy && !deleting}
          whileTap={{ scale: 0.97 }}
          className="rounded-xl bg-[#0d0e0e] bg-[url(./grain.svg)] p-3 font-semibold text-white"
        >
          {busy && !deleting && <ActionSpinner />} Save subscription
        </motion.button>
      </motion.form>
    </Modal>
  );
}
