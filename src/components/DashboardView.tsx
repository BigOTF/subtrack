"use client";
import { useState, useEffect } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Layers,
  LayoutGrid,
  WalletCards,
  CalendarDays,
  PiggyBank,
  Plus,
  ArrowRight,
  ChevronRight,
  Check,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { ScrollProgress } from "@/components/ScrollProgress";
import gsap from "gsap";
import { usePlans } from "@/hooks/usePlans";
import type { Plan } from "@/types/subscription";
import { Brand } from "@/components/Brand";
import { Landscape } from "@/components/Landscape";
import { Editor } from "@/components/Editor";
import { Breakdown } from "@/components/Breakdown";
import { total, money, renewal } from "@/utils/billing";
import { useDashboard } from "@/hooks/useDashboard";
import Link from "next/link";
const grid =
  "grid grid-cols-[minmax(0,1fr)_auto_20px] sm:grid-cols-[1.4fr_1fr_1fr_auto_20px] items-center gap-3";
export default function DashboardView({ tab }: { tab: number }) {
  const { plans, open } = useDashboard();
  const [query, search] = useState("");
  const [selected, pick] = useState<string[]>([]);
  const active = plans.filter((p) => !p.paused);
  const now = new Date();
  const due = (p: Plan) => renewal(p, now);
  const date = (p: Plan) =>
    due(p).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  const sorted = [...active].sort((a, b) => +due(a) - +due(b));
  const savings = total(active.filter((p) => selected.includes(p.id)));
  const list = tab === 2 ? sorted : tab === 3 ? active : plans;
  const shown = tab
    ? list.filter((p) =>
        (p.name + " " + p.category).toLowerCase().includes(query.toLowerCase()),
      )
    : plans.slice(0, 6);
  return (
    <>
      {" "}
      {!tab && (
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
                  <b className="mt-1 block text-lg">
                    {money(total(active) * 12)}
                  </b>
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
      )}
      {tab === 3 && (
        <section className="rounded-2xl bg-teal-900 p-6 text-white">
          <h2>Select plans to preview savings without changing them.</h2>
          <div className="my-3 text-3xl font-bold">
            {money(savings)} / month
          </div>
          {money(savings * 12)} saved per year ·{" "}
          {money(total(active) - savings)} remaining per month
        </section>
      )}
      <div
        className={
          !tab ? "grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]" : ""
        }
      >
        <section className="min-w-0 rounded-3xl border border-black/7 bg-white p-5 sm:p-6">
          {!tab ? (
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">
                My subscriptions
              </h2>
              <Link
                href="/dashboard/subscriptions"
                className="flex items-center gap-2 text-sm font-semibold text-teal-800"
              >
                View all <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <label className="flex items-center gap-3">
              <Search size={18} />
              <input
                aria-label="Search"
                placeholder="Search services or categories"
                className="w-full p-2"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          )}
          <div
            className={grid + " mt-5 pb-3 text-xs font-medium text-gray-500"}
          >
            <span>Service</span>
            <span className="hidden sm:block">Billing cycle</span>
            <span className="hidden sm:block">Next payment</span>Price
          </div>
          {!shown.length && (
            <p className="py-6">
              {query
                ? "No matching subscriptions."
                : "No subscriptions yet. Add your first service."}
            </p>
          )}
          {shown.map((p) => {
            const checked = selected.includes(p.id);
            return (
              <motion.button
                key={p.id}
                whileTap={{ scale: 0.99 }}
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
                  " w-full border-t border-gray-100 py-3.5 text-left text-sm hover:bg-gray-50"
                }
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Brand name={p.name} />
                  <span className="min-w-0">
                    <b className="block truncate">{p.name}</b>
                    <span className="hidden truncate text-xs text-gray-500 sm:block">
                      {p.category}
                    </span>
                    <span className="block text-xs text-gray-500 sm:hidden">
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
                <b>{money(p.price)}</b>
                {tab === 3 ? (
                  <span className="size-5 rounded border border-teal-700">
                    {checked && <Check size={18} />}
                  </span>
                ) : (
                  <ChevronRight size={16} className="text-gray-400" />
                )}
              </motion.button>
            );
          })}
        </section>
        {!tab && (
          <section className="min-w-0 rounded-3xl border border-black/7 bg-white p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">
                Upcoming renewals
              </h2>
              <Link
                href="/dashboard/renewals"
                aria-label="All renewals"

                className="rounded-full border border-gray-200 p-2"
              >
                <ArrowUpRight size={16} />
              </Link>
            </div>
            {!active.length && "No upcoming payments."}
            {sorted.slice(0, 5).map((p) => (
              <button
                key={p.id}
                onClick={() => open(p)}
                className="flex w-full items-center gap-4 border-b border-gray-100 py-4 text-left text-sm last:border-none hover:bg-gray-50"
              >
                <span className="grid w-12 shrink-0 place-items-center rounded-xl bg-[#eff5f2] py-1 text-[10px] font-bold uppercase text-teal-900">
                  {due(p).toLocaleDateString("en-US", { month: "short" })}
                  <span className="text-lg">{due(p).getDate()}</span>
                </span>
                <span className="min-w-0">
                  <b className="block truncate">{p.name}</b>
                  <span className="text-xs text-gray-500">
                    {p.annual ? "Yearly" : "Monthly"}
                  </span>
                </span>
                <b className="ml-auto">{money(p.price)}</b>
              </button>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
