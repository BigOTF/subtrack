export function ProfileFields({
  name = "",
  budget = "",
}: {
  name?: string;
  budget?: number | string;
}) {
  return (
    <div className="grid gap-5 text-sm font-semibold [&_input]:mt-2 [&_input]:block [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#282e25]/20 [&_input]:p-3 [&_input]:font-normal">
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
      <label>
        Monthly budget (USD)
        <input
          name="budget"
          required
          type="number"
          min="0.01"
          step="0.01"
          max="99999999"
          defaultValue={budget}
          placeholder="150.00"
        />
      </label>
    </div>
  );
}
