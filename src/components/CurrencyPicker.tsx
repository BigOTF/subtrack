import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { currencies, type Currency } from "@/types/subscription";
export function CurrencyPicker({
  value,
  change,
  label,
}: {
  value: Currency;
  change: (c: Currency) => void;
  label: string;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-base font-semibold">{label}</legend>
      <div className="rounded-2xl border border-black/5 bg-neutral-100 p-1">
        <div className="relative grid grid-cols-4">
          <motion.span
            aria-hidden
            initial={false}
            animate={{ x: currencies.indexOf(value) * 100 + "%" }}
            transition={{ type: "spring", stiffness: 460, damping: 36 }}
            className="absolute inset-y-0 left-0 w-1/4 rounded-xl bg-[#07574e] bg-[url(./grain.svg)] shadow-sm"
          />
          {currencies.map((c) => (
            <motion.button
              key={c}
              type="button"
              aria-pressed={value === c}
              whileTap={{ scale: 0.95 }}
              onClick={() => change(c)}
              className="relative flex min-h-11 cursor-pointer items-center justify-center gap-1 text-sm font-semibold"
              initial={false}
              animate={{ color: c === value ? "#ffffff" : "#383e3b" }}
              transition={{ duration: 0.15 }}
            >
              {value === c && (
                <motion.span
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <Check size={15} />
                </motion.span>
              )}
              {c}
            </motion.button>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
