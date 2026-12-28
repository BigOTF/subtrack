import { useState } from "react";
import type { Plan } from "@/types/subscription";
import { exportCSV, importCSV } from "@/utils/csv";
export function Transfer({
  plans,
  save,
  busy,
}: {
  plans: Plan[];
  save: (items: Plan[]) => Promise<boolean | undefined>;
  busy: boolean;
}) {
  const [items, preview] = useState<Plan[]>([]),
    [error, warn] = useState("");
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([exportCSV(plans)], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "subtrack.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <details className="min-w-0">
      <summary className="cursor-pointer">Import / export CSV</summary>
      <div className="grid gap-3 p-4 bg-white rounded-2xl mt-2">
        <button className="text-left underline" onClick={download}>
          Download plans or empty template
        </button>
        <label>
          Import a CSV using the same columns
          <input
            className="block mt-2 w-full file:rounded-xl file:p-2 file:bg-teal-800 file:text-white"
            type="file"
            accept=".csv"
            disabled={busy}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              preview([]);
              warn("");
              e.target.value = "";
              if (!f) return;
              try {
                if (f.size > 500000) throw Error("Choose a CSV under 500 KB.");
                const data = importCSV(await f.text());
                if (data.length + plans.length > 1000)
                  throw Error("Limit: 1,000 plans.");
                preview(data);
              } catch (e) {
                warn((e as Error).message);
              }
            }}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        {!!items.length && (
          <>
            <p>
              {items
                .slice(0, 3)
                .map((p) => p.name)
                .join(", ")}{" "}
              &middot; Existing plans stay. Duplicates will be added.
            </p>
            <button
              className="bg-teal-800 text-white rounded-xl p-2"
              disabled={busy}
              onClick={async () => {
                if (await save([...items, ...plans])) preview([]);
              }}
            >
              Add {items.length} {items.length === 1 ? "plan" : "plans"}
            </button>
          </>
        )}
      </div>
    </details>
  );
}
