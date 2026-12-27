import { useId } from "react";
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
  const id = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <div className="flex rounded-xl bg-neutral-100 p-1">
        {currencies.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={value === c}
            className="relative flex flex-1 cursor-pointer items-center justify-center gap-1 py-2 text-xs font-semibold"
            onClick={() => change(c)}
          >
            {value === c && (
              <>
                <motion.span
                  layoutId={id}
                  className="absolute inset-0 rounded-lg bg-teal-100"
                />
                <Check size={13} className="relative" />
              </>
            )}
            <span className="relative">{c}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
