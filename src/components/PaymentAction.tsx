import { useState } from "react";
import { Check, X } from "lucide-react";
import { Modal } from "./Modal";
import { PlanField } from "./PlanField";
import { useDashboard } from "@/hooks/useDashboard";
import { dayKey, money } from "@/utils/billing";
import type { Payment } from "@/types/subscription";
export function PaymentAction({
  bill,
  history = false,
}: {
  bill: Payment;
  history?: boolean;
}) {
  const { payments = [], savePayments, busy, failure } = useDashboard();
  const previous = payments.find(
    (p) => p.planId === bill.planId && p.due === bill.due,
  );
  const entry = previous ?? bill;
  const [visible, show] = useState(false),
    [message, set] = useState("");
  if (!savePayments) return null;
  const save = savePayments;
  async function update(payment?: Payment) {
    const rest = payments.filter((p) => p !== previous);
    if (payment && rest.length >= 4000) {
      set("Payment history is full.");
      return;
    }
    if (await save(payment ? [payment, ...rest] : rest)) show(false);
    else set("Unable to update payment.");
  }
  return (
    <>
      <button
        className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900"
        aria-label={
          (previous ? "Edit payment for " : "Mark paid for ") + entry.name
        }
        onClick={() => {
          set("");
          show(true);
        }}
      >
        {previous && <Check size={14} />}
        {history ? "Edit" : previous ? "Paid" : "Mark paid"}
      </button>
      {visible && (
        <Modal
          label="Payment details"
          busy={busy}
          close={() => {
            if (!busy) show(false);
          }}
        >
          <form
            className="grid gap-4 p-6"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const paid = String(data.get("date"));
              if (paid > dayKey(new Date())) {
                set("Choose today or an earlier date.");
                return;
              }
              void update({
                ...entry,
                paid,
                amount: Number(data.get("amount")),
              });
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {previous ? "Edit payment" : "Record payment"}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => show(false)}
              >
                <X />
              </button>
            </div>
            <p className="break-words">
              {entry.name} &middot; Due {entry.due}
            </p>
            <label>
              Amount paid ({entry.currency})
              <input
                className="mt-1 block w-full rounded-xl border border-slate-300 p-3"
                name="amount"
                type="number"
                min=".01"
                step=".01"
                max="99999999"
                required
                defaultValue={entry.amount.toFixed(2)}
              />
            </label>
            <PlanField date dateLabel="Payment date" initial={entry.paid} />
            <p className="text-sm text-slate-600">
              This records a payment you already made. Your plan price stays the
              same.
            </p>
            {message && <p role="alert">{failure || message}</p>}
            <button
              disabled={busy}
              className="rounded-xl bg-teal-900 p-3 font-semibold text-white"
            >
              Save payment
            </button>
            {previous && (
              <button
                type="button"
                className="text-red-700"
                disabled={busy}
                onClick={() => void update()}
              >
                Undo payment
              </button>
            )}
          </form>
        </Modal>
      )}
    </>
  );
}
export function PaymentHistory() {
  const { payments = [] } = useDashboard();
  const [limit, setLimit] = useState(20);
  if (!payments.length) return null;
  return (
    <details className="rounded-3xl border border-black/10 bg-white p-5">
      <summary className="cursor-pointer font-semibold">
        Payment history ({payments.length})
      </summary>
      {payments
        .slice()
        .sort((a, b) => b.paid.localeCompare(a.paid))
        .slice(0, limit)
        .map((p) => (
          <div
            className="flex flex-wrap items-center gap-3 border-b border-black/10 py-3 last:border-0"
            key={p.planId + p.due}
          >
            <div className="min-w-0 flex-1">
              <b className="block truncate">{p.name}</b>
              <span className="text-sm text-slate-600">{p.paid}</span>
            </div>
            <b>{money(p.amount, p.currency)}</b>
            <PaymentAction bill={p} history />
          </div>
        ))}
      {limit < payments.length && (
        <button
          className="mt-3 font-semibold text-teal-900"
          onClick={() => setLimit(limit + 20)}
        >
          Show older payments
        </button>
      )}
    </details>
  );
}
