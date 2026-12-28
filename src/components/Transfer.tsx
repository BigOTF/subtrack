import { Modal } from "./Modal";
import { Download, Upload, ArrowDownUp, X } from "lucide-react";
import { useState } from "react";
import type { Plan } from "@/types/subscription";
import { exportCSV, importCSV } from "@/utils/csv";
export function Transfer({
  plans,
  failure,
  save,
  busy,
}: {
  failure: string;
  plans: Plan[];
  save: (items: Plan[]) => Promise<boolean | undefined>;
  busy: boolean;
}) {
  const [items, preview] = useState<Plan[]>([]),
    [error, warn] = useState("");
  const [shown, show] = useState(false);
  function close() {
    if (!busy) {
      show(false);
      preview([]);
      warn("");
    }
  }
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
    <>
      <button
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 group-data-[light=true]/shell:border-slate-300 px-2.5 sm:px-3 text-sm font-medium"
        aria-label="Import / export CSV"
        onClick={() => show(true)}
      >
        <ArrowDownUp size={17} />
        <span className="hidden md:inline">CSV</span>
      </button>
      {shown && (
        <Modal label="Import / export CSV" close={close} busy={busy}>
          <div className="grid gap-5 p-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Import / export CSV</h2>
              <button aria-label="Close" onClick={close}>
                <X />
              </button>
            </div>
            <button
              className="flex gap-3 items-center rounded-xl bg-teal-50 p-4 text-teal-950 font-semibold"
              onClick={download}
            >
              <Download size={19} />
              {plans.length
                ? "Download subscriptions"
                : "Download CSV template"}
            </button>
            <label className="relative flex flex-col items-center gap-2 rounded-2xl border border-dashed border-teal-700/50 p-6 text-center focus-within:ring-2 focus-within:ring-teal-600">
              <Upload size={22} />
              <b>Choose a CSV file</b>
              <span className="text-sm text-slate-600">
                Use the downloaded column order &middot; 500 KB max
              </span>
              <input
                className="absolute inset-0 size-full cursor-pointer opacity-0"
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
                    if (f.size > 500000)
                      throw Error("Choose a CSV under 500 KB.");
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
            {(error || failure) && <p role="alert">{error || failure}</p>}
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
                    if (await save([...items, ...plans])) close();
                  }}
                >
                  Add {items.length} {items.length === 1 ? "plan" : "plans"}
                </button>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
