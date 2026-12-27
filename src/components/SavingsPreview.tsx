import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { demo } from "@/constants/demo";
import { money, total } from "@/utils/billing";
import { Brand } from "./Brand";
import { Summary } from "./Summary";
const sample = demo(new Date(2026, 0, 1));
export function SavingsPreview() {
  const [excluded, set] = useState<string[]>([]);
  const kept = sample.filter((p) => !excluded.includes(p.id));
  return (
    <MotionConfig reducedMotion="user">
      <div className="mt-9">
        <Summary active={kept} />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-[#0d0e0e] bg-[url(./grain.svg)] p-6 text-white">
          <div>
            <h3 className="text-xl font-semibold">What would you drop?</h3>
            <p className="mt-1 text-sm text-[#d4f2eb]">
              Choose a sample plan to see how the dashboard changes.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {sample.slice(0, 3).map((p) => {
                const off = excluded.includes(p.id);
                return (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    key={p.id}
                    aria-pressed={off}
                    onClick={() =>
                      set(
                        off
                          ? excluded.filter((id) => id !== p.id)
                          : [...excluded, p.id],
                      )
                    }
                    className={
                      "flex cursor-pointer items-center gap-2 rounded-2xl p-2 pr-3 text-sm font-semibold text-[#092d29] " +
                      (off ? "bg-[#aceadc] bg-[url(./grain.svg)]" : "bg-white bg-[url(./grain.svg)]")
                    }
                  >
                    <Brand name={p.name} />
                    {p.name}
                    {off ? <Check size={16} /> : <Minus size={16} />}
                  </motion.button>
                );
              })}
            </div>
          </div>
          <div role="status" className="pr-4 text-sm">
            Potential yearly savings
            <motion.b
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 1 }}
              key={excluded.join()}
              className="block text-4xl tracking-tight"
            >
              {money(total(sample.filter((p) => excluded.includes(p.id))) * 12)}
            </motion.b>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
