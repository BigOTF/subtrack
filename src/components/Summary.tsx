import { Landscape } from "./Landscape";
import { Breakdown } from "./Breakdown";
import { WalletCards } from "lucide-react";
import type { Plan } from "@/types/subscription";
import { total, money } from "@/utils/billing";
export function Summary({ active }: { active: Plan[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <section className="relative isolate overflow-hidden rounded-3xl bg-teal-100">
        <div className="absolute inset-0 -z-10 max-sm:-right-32">
          <Landscape />
        </div>
        <div className="p-7 text-[#103f37] sm:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <WalletCards size={19} />
            Monthly spend
          </p>
          <div className="mt-1 text-[clamp(1.6rem,9vw,3rem)] break-words font-bold tracking-[-2.5px] sm:text-[58px]">
            {money(total(active))}
          </div>
          <div className="mt-10 flex gap-5 text-xs font-medium sm:gap-8 sm:text-sm">
            <div>
              Annual estimate
              <b className="mt-1 block text-lg">{money(total(active) * 12)}</b>
            </div>
            <div className="border-l border-teal-950/20 pl-5">
              Active plans
              <b className="mt-1 block text-lg">{active.length}</b>
            </div>
          </div>
        </div>
      </section>
      <Breakdown plans={active} />
    </div>
  );
}
