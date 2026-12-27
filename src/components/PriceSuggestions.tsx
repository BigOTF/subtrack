import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { monthlyListing } from "@/constants/pricing";
import { money } from "@/utils/billing";
import type { Currency } from "@/types/subscription";
export function PriceSuggestions({
  name,
  currency,
  apply,
}: {
  name: string;
  currency: Currency;
  apply: (amount: number) => void;
}) {
  const listing = monthlyListing(name, currency);
  if (!listing) return null;
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      aria-label="Suggested prices"
      className="rounded-xl bg-[#def2ed] bg-[url(./grain.svg)] p-3 text-xs text-teal-950"
    >
      <div className="flex items-center justify-between gap-2">
        <b>{listing.region} · monthly</b>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={listing.url}
          className="flex items-center gap-1 underline underline-offset-2"
        >
          Official prices
          <ArrowUpRight size={13} />
        </a>
      </div>
      <div className="my-2 flex flex-wrap gap-1.5">
        {Object.entries(listing.prices).map(([tier, price]) => (
          <motion.button
            key={tier}
            type="button"
            whileTap={{ scale: 0.97 }}
            className="rounded-lg border border-teal-900/10 bg-white/80 px-2 py-2 hover:bg-white"
            onClick={() => apply(price)}
          >
            {tier} <b>{money(price, currency)}</b>
          </motion.button>
        ))}
      </div>
      <p>
        Checked {listing.checked}. Choose a price or enter your actual bill.
      </p>
    </motion.section>
  );
}
