import { CurrencyPicker } from "./CurrencyPicker";
import type { Currency } from "@/types/subscription";
export function ProfileFields({
  currency,
  change,
  name = "",
  budget = "",
}: {
  currency: Currency;
  change: (c: Currency) => void;
  name?: string;
  budget?: number | string;
}) {
  return (
    <div className="grid gap-5 text-base font-semibold [&_input]:mt-2 [&_input]:block [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#092d29]/20 [&_input]:p-3 [&_input]:font-normal">
      <label>
        Display name
        <input
          name="name"
          autoComplete="given-name"
          required
          pattern=".*\S.*"
          maxLength={32}
          defaultValue={name}
          placeholder="Your name"
        />
      </label>
      <CurrencyPicker
        label="Display currency"
        value={currency}
        change={change}
      />
      <label>
        Monthly budget ({currency}){" "}
        <span className="text-sm font-normal text-neutral-600">Optional</span>
        <input
          key={currency}
          name="budget"
          aria-describedby="budget-help"
          type="number"
          min="0.01"
          step="0.01"
          max="99999999"
          defaultValue={budget || ""}
          placeholder="No spending target"
        />
        <span
          id="budget-help"
          className="mt-2 block text-sm font-normal text-neutral-600"
        >
          How much you want to spend on subscriptions each month. Leave blank to
          track costs without a target.
        </span>
      </label>
    </div>
  );
}
