import { monthlyListing } from "@/constants/pricing";
import { money } from "@/utils/billing";
import type { Currency } from "@/types/subscription";
const guides: Record<string, string> = {
  spotify: "https://support.spotify.com/ng/article/cancel-premium/",
  netflix: "https://help.netflix.com/en/node/407",
  icloud: "https://support.apple.com/en-ng/108318",
};
export function Compare({
  name,
  currency,
  price,
  split,
}: {
  name: string;
  currency: Currency;
  price: number;
  split: number;
}) {
  const listing = monthlyListing(name, currency);
  const key = name
    .trim()
    .toLowerCase()
    .match(/^(?:apple )?(spotify|netflix|icloud)\b/)?.[1];
  return (
    <>
      {listing && price > 0 && split > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">
            Compare monthly plans
          </summary>
          <p className="my-2">
            {listing.region} &middot; checked {listing.checked}. Assuming the
            same split. Check sharing rules and eligibility.
          </p>
          {Object.entries(listing.prices).map(([label, n]) => (
            <p className="flex justify-between gap-2 py-1" key={label}>
              {label} &middot; {money(n, currency)}
              <b>
                {price === n
                  ? "Same price"
                  : money(Math.abs(price - n) / split, currency) +
                    (price > n ? " less" : " more")}{" "}
                / mo
              </b>
            </p>
          ))}
          <a
            className="underline"
            href={listing.url}
            target="_blank"
            rel="noreferrer"
          >
            Check current prices
          </a>
        </details>
      )}
      {key && (
        <a
          target="_blank"
          rel="noreferrer"
          className="text-sm underline"
          href={guides[key]}
        >
          Official cancellation guide
        </a>
      )}
    </>
  );
}
