"use client";
import { PaymentHistory } from "./PaymentAction";
import { RateImpact } from "./RateImpact";
import { Notifications } from "./Notifications";
import { Insights } from "./Insights";
import { SavingsPanel } from "./SavingsPanel";
import { useExchange } from "@/hooks/useExchange";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Check,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { RenewalCalendar, RenewalSwitcher } from "./RenewalCalendar";
import { Summary } from "./Summary";
import type { Plan } from "@/types/subscription";
import { Brand } from "@/components/Brand";

import { dayKey, total, money, renewal, convertPlans } from "@/utils/billing";
import { useDashboard } from "@/hooks/useDashboard";
import Link from "next/link";
const grid = "grid grid-cols-subgrid col-span-full items-center sm:px-3";
const columns =
  "grid grid-cols-[minmax(0,1fr)_auto_20px] sm:grid-cols-[minmax(0,1.3fr)_1fr_1fr_auto_20px] gap-x-2 sm:gap-x-3";
export default function DashboardView({
  tab,
  today,
  previewNavigate,
}: {
  tab: number;
  today?: Date;
  previewNavigate?: (tab: number) => void;
}) {
  const {
    plans,
    open,
    payments = [],
    timeline,
    currency = "USD",
  } = useDashboard();
  const [calendar, toggle] = useState(false);
  const [query, search] = useState("");
  const [selected, pick] = useState<string[]>([]);
  const active = plans.filter((p) => !p.paused);
  const foreign = [
    ...new Set(
      active.map((p) => p.currency ?? "USD").filter((c) => c !== currency),
    ),
  ];
  const { rates, quote, loading, refresh } = useExchange(
    currency,
    foreign.length > 0 ||
      payments.some((p) => p.currency !== currency) ||
      !!timeline?.some((s) =>
        Object.entries(s.totals).some(([key, n]) => key !== currency && !!n),
      ),
  );
  const { included, missing } = convertPlans(active, currency, rates);
  const now = today ?? new Date();
  const due = (p: Plan) => renewal(p, now);
  const date = (p: Plan) =>
    due(p).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  const sorted = [...active].sort((a, b) => +due(a) - +due(b));
  const savings = total(included.filter((p) => selected.includes(p.id)));
  const list = tab === 2 ? sorted : tab === 3 ? active : plans;
  const shown = tab
    ? list.filter((p) =>
        (p.name + " " + p.category + " " + (p.payment ?? ""))
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
    : plans.slice(0, 6);
  return (
    <>
      {" "}
      {!previewNavigate && (
        <Notifications
          now={now}
          current={missing.length ? undefined : total(included)}
        />
      )}
      {!tab && !missing.length && (
        <Summary active={included} count={active.length} />
      )}
      {!tab && !previewNavigate && !missing.length && (
        <Insights rates={rates} current={total(included)} />
      )}
      {foreign.length > 0 && (
        <div
          role="status"
          className="rounded-2xl border border-black/10 bg-white/70 p-4 text-sm"
        >
          {quote && rates ? (
            <>
              <p className="font-semibold">
                Estimated using{" "}
                <a
                  target="_blank"
                  rel="noreferrer"
                  href="https://www.cbn.gov.ng/rates/exchratebycurrency.html"
                  className="text-teal-800 underline"
                >
                  CBN rates
                </a>{" "}
                &middot; {quote.date}
                {quote.cached ? " (cached)" : ""}
              </p>
              <p className="mt-1">
                {foreign
                  .map(
                    (c) =>
                      "1 " +
                      c +
                      " = " +
                      rates[c]!.value.toLocaleString("en-US", {
                        maximumSignificantDigits: 6,
                      }) +
                      " " +
                      currency,
                  )
                  .join("  /  ")}
                . Your bank may charge a different rate.
              </p>
              {!previewNavigate &&
                currency === "NGN" &&
                rates.USD &&
                foreign.includes("USD") && (
                  <RateImpact
                    date={quote.date}
                    rate={rates.USD.value}
                    usd={total(
                      active.filter((p) => (p.currency ?? "USD") === "USD"),
                    )}
                  />
                )}
            </>
          ) : (
            <>
              <p className="font-semibold">
                {loading
                  ? "Getting CBN exchange rates..."
                  : "Rates unavailable. Showing monthly costs in their original currencies."}
              </p>
              <div className="mt-2 flex flex-wrap gap-4">
                {[...new Set(active.map((p) => p.currency ?? "USD"))].map(
                  (c) => (
                    <b key={c}>
                      {money(
                        total(
                          active.filter((p) => (p.currency ?? "USD") === c),
                        ),
                        c,
                      )}{" "}
                      {c}
                    </b>
                  ),
                )}
                {!loading && (
                  <button className="underline" onClick={refresh}>
                    Retry
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
      {tab === 3 && !missing.length && (
        <SavingsPanel
          amount={savings}
          current={total(included)}
          count={selected.length}
          clear={() => pick([])}
        />
      )}
      {tab === 2 && <RenewalSwitcher calendar={calendar} toggle={toggle} />}
      {tab === 2 && !previewNavigate && <PaymentHistory />}
      {tab === 2 && calendar ? (
        <RenewalCalendar rates={rates} complete={!missing.length} />
      ) : (
        <div
          className={
            !tab ? "grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]" : ""
          }
        >
          <section className="min-w-0 rounded-3xl border border-black/7 bg-white shadow-sm shadow-slate-900/5 p-5 sm:p-6">
            {!tab ? (
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold tracking-tight">
                  My subscriptions
                </h2>
                <Link
                  href="/dashboard/subscriptions"
                  onNavigate={
                    previewNavigate
                      ? (e) => {
                          e.preventDefault();
                          previewNavigate(1);
                        }
                      : undefined
                  }
                  className="flex items-center gap-2 text-base font-semibold text-[#07574e]"
                >
                  View all <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex w-full max-w-md items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-1 text-teal-900 shadow-sm focus-within:ring-2 focus-within:ring-teal-600">
                  <Search size={18} />
                  <input
                    aria-label="Search"
                    placeholder="Search services, categories or payment methods"
                    type="search"
                    className="min-w-0 flex-1 py-2 outline-none placeholder:text-neutral-600"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
                <span
                  aria-live="polite"
                  className="text-sm tabular-nums text-neutral-600"
                >
                  {tab === 3
                    ? selected.length + " of " + list.length + " selected"
                    : shown.length + " of " + list.length + " plans"}
                </span>
              </div>
            )}
            <div className={columns}>
              <div
                className={
                  grid + " mt-5 pb-3 text-sm font-semibold text-neutral-600"
                }
              >
                <span>Service</span>
                <span className="hidden sm:block">Billing cycle</span>
                <span className="hidden sm:block">Next payment</span>
                <span className="text-right">Price</span>
              </div>
              {!shown.length && (
                <div
                  role="status"
                  className="col-span-full rounded-2xl bg-slate-50 px-4 py-9 text-center"
                >
                  <p className="font-semibold">
                    {query
                      ? "No matching subscriptions."
                      : plans.length
                        ? "No active subscriptions."
                        : "No subscriptions yet. Add your first service."}
                  </p>
                  {query ? (
                    <button
                      className="mt-3 text-teal-900 underline"
                      onClick={() => search("")}
                    >
                      Clear search
                    </button>
                  ) : (
                    <button
                      className="mt-3 text-teal-900 underline"
                      onClick={() => open(null)}
                    >
                      Track a service
                    </button>
                  )}
                </div>
              )}
              {shown.map((p) => {
                const checked = selected.includes(p.id);
                return (
                  <motion.button
                    key={p.id}
                    whileTap={{ scale: 0.99 }}
                    disabled={tab === 3 && !!missing.length}
                    aria-pressed={tab === 3 ? checked : undefined}
                    onClick={() =>
                      tab === 3
                        ? pick(
                            checked
                              ? selected.filter((id) => id !== p.id)
                              : [...selected, p.id],
                          )
                        : open(p)
                    }
                    className={
                      grid +
                      (checked ? " rounded-xl bg-[#e1f6ee]" : " ") +
                      " w-full border-t border-neutral-300/60 py-3.5 text-left text-base hover:bg-[#eaf3f1]"
                    }
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Brand custom={p.logo} name={p.name} />
                      <span className="min-w-0">
                        <b className="block truncate">{p.name}</b>
                        <span className="hidden truncate text-sm text-neutral-600 sm:block">
                          {p.category}
                          {p.payment ? " / " + p.payment : ""}
                          {(p.split ?? 1) > 1 ? " / 1 of " + p.split : ""}
                          {p.trial && p.date === dayKey(due(p))
                            ? " / Trial"
                            : ""}
                        </span>
                        <span className="block text-sm text-neutral-600 sm:hidden">
                          {p.paused ? "Paused" : date(p)}
                        </span>
                      </span>
                    </span>
                    <span className="hidden sm:block">
                      {p.annual ? "Yearly" : "Monthly"}
                    </span>
                    <span className="hidden sm:block">
                      {p.paused ? "Paused" : date(p)}
                    </span>
                    <b className="text-right tabular-nums">
                      {money(p.price, p.currency)}
                    </b>
                    {tab === 3 ? (
                      <span className="grid size-5 place-items-center rounded-md border border-teal-800 in-aria-pressed:bg-teal-800 in-aria-pressed:text-white">
                        {checked && <Check size={18} />}
                      </span>
                    ) : (
                      <ChevronRight size={16} className="text-neutral-400" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </section>
          {!tab && (
            <section className="min-w-0 rounded-3xl border border-black/7 bg-white shadow-sm shadow-slate-900/5 p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xl font-semibold tracking-tight">
                  Upcoming renewals
                </h2>
                <Link
                  href="/dashboard/renewals"
                  onNavigate={
                    previewNavigate
                      ? (e) => {
                          e.preventDefault();
                          previewNavigate(2);
                        }
                      : undefined
                  }
                  aria-label="All renewals"

                  className="rounded-full border border-neutral-200 p-2"
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
              {!active.length && "No upcoming payments."}
              {sorted.slice(0, 5).map((p) => (
                <button
                  key={p.id}
                  onClick={() => open(p)}
                  className="flex w-full items-center gap-4 border-b border-neutral-300/60 py-4 text-left text-base last:border-none hover:bg-[#eaf3f1]"
                >
                  <span className="grid w-12 shrink-0 place-items-center rounded-xl bg-[#def2ed] bg-[url(./grain.svg)] py-1 text-xs font-bold uppercase text-[#101414]">
                    {due(p).toLocaleDateString("en-US", { month: "short" })}
                    <span className="text-lg">{due(p).getDate()}</span>
                  </span>
                  <span className="min-w-0">
                    <b className="block truncate">{p.name}</b>
                    <span className="text-sm text-neutral-600">
                      {p.annual ? "Yearly" : "Monthly"}
                    </span>
                  </span>
                  <b className="ml-auto">{money(p.price, p.currency)}</b>
                </button>
              ))}
            </section>
          )}
        </div>
      )}
    </>
  );
}
