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
const tabs = ["Overview", "Subscriptions", "Renewals", "Savings"];
const icons = [LayoutGrid, WalletCards, CalendarDays, PiggyBank];
const grid =
  "grid grid-cols-[minmax(0,1fr)_auto_20px] sm:grid-cols-[1.4fr_1fr_1fr_auto_20px] items-center gap-3";
export default function Home() {
  const { plans, save, warning } = usePlans();
  const [tab, go] = useState(0);
  const [query, search] = useState("");
  const [edit, open] = useState<Plan | null>();
  const [selected, pick] = useState<string[]>([]);
  const reduced = useReducedMotion();
  const loaded = !!plans;
  useEffect(() => {
    if (!loaded || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from("main > *", {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        clearProps: "all",
      });
    });
    return () => ctx.revert();
  }, [loaded, tab, reduced]);
  if (!plans)
    return (
      <main className="grid min-h-screen place-items-center text-teal-800">
        <Layers className="motion-safe:animate-pulse" />
      </main>
    );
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
  function navigate(i: number) {
    go(i);
    search("");
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#f6f8f7] pb-16 font-['DM_Sans_Variable'] text-[#152925] [&_button]:cursor-pointer">
        <ScrollProgress />
        <header className="border-b border-black/7 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-9 lg:flex-nowrap">
            <button
              onClick={() => navigate(0)}
              className="flex items-center gap-2 text-2xl font-extrabold tracking-[-1.2px]"
            >
              <Layers className="size-9 rounded-xl bg-teal-800 p-1.5 text-white" />
              Subtrack
            </button>
            <nav aria-label="Dashboard" className="order-last flex w-full justify-around gap-1 lg:order-none lg:w-auto">
              {tabs.map((label, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={label}
                    aria-current={tab === i ? "page" : undefined}
                    onClick={() => navigate(i)}
                    className={
                      "relative flex flex-col items-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-semibold sm:flex-row sm:px-4 sm:text-sm " +
                      (tab === i
                        ? "text-teal-900"
                        : "text-gray-600 hover:text-teal-800")
                    }
                  >
                    {tab === i && (
                      <motion.span
                        layoutId="nav"
                        className="absolute inset-0 rounded-2xl bg-[#e1f3ed] sm:rounded-full"
                      />
                    )}
                    <Icon className="relative" size={17} />
                    <span className="relative">{label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="flex items-center gap-3 text-sm font-semibold">
              <span className="grid size-9 place-items-center rounded-full bg-[#ffdfbb] text-amber-950">
                JD
              </span>
              Jamie Doe
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-9 sm:pt-10">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-bold tracking-[-1px] sm:text-[34px]">
              {tabs[tab]}
            </h1>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => open(null)}
              className="flex items-center gap-1 rounded-xl bg-[#096654] px-2 sm:px-4 py-3 text-sm font-semibold text-white hover:bg-teal-950"
            >
              <Plus size={18} />
              <span>Add<span className="max-sm:sr-only"> subscription</span></span>
            </motion.button>
          </div>
          {warning && (
            <p>Storage unavailable. Changes may be lost after refresh.</p>
          )}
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
                  <button
                    onClick={() => navigate(1)}
                    className="flex items-center gap-2 text-sm font-semibold text-teal-800"
                  >
                    View all <ArrowRight size={16} />
                  </button>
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
                className={
                  grid + " mt-5 pb-3 text-xs font-medium text-gray-500"
                }
              >
                <span>Service</span>
                <span className="hidden sm:block">Billing cycle</span>
                <span className="hidden sm:block">Next payment</span>Price
              </div>
              {!shown.length && (
                <p className="py-6">{query ? "No matching subscriptions." : "No subscriptions yet. Add your first service."}</p>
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
                  <button
                    aria-label="All renewals"
                    onClick={() => navigate(2)}
                    className="rounded-full border border-gray-200 p-2"
                  >
                    <ArrowUpRight size={16} />
                  </button>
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
        </main>
        {edit !== undefined && (
          <Editor
            plan={edit ?? undefined}
            close={() => open(undefined)}
            save={(p) => {
              save(
                edit
                  ? plans.map((item) => (item.id === p.id ? p : item))
                  : [p, ...plans],
              );
              open(undefined);
            }}
            remove={() => {
              save(plans.filter((item) => item.id !== edit?.id));
              open(undefined);
            }}
          />
        )}
      </div>
    </MotionConfig>
  );
}
