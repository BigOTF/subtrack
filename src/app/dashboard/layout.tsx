"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardContext } from "@/hooks/useDashboard";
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
const paths = [
  "/dashboard",
  "/dashboard/subscriptions",
  "/dashboard/renewals",
  "/dashboard/savings",
];
export default function Layout({ children }: { children: React.ReactNode }) {
  const tab = paths.indexOf(usePathname());
  const { plans, save, warning } = usePlans();
  const [edit, open] = useState<Plan | null>();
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
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#f6f8f7] pb-16 font-['DM_Sans_Variable'] text-[#152925] [&_button]:cursor-pointer">
        <ScrollProgress />
        <header className="border-b border-black/7 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-9 lg:flex-nowrap">
            <Link
              href="/"
              className="flex items-center gap-2 text-2xl font-extrabold tracking-[-1.2px]"
            >
              <Layers className="size-9 rounded-xl bg-teal-800 p-1.5 text-white" />
              Subtrack
            </Link>
            <nav
              aria-label="Dashboard"
              className="order-last flex w-full justify-around gap-1 lg:order-none lg:w-auto"
            >
              {tabs.map((label, i) => {
                const Icon = icons[i];
                return (
                  <Link
                    href={paths[i]}
                    key={label}
                    aria-current={tab === i ? "page" : undefined}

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
                  </Link>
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
              <span>
                Add<span className="max-sm:sr-only"> subscription</span>
              </span>
            </motion.button>
          </div>
          {warning && (
            <p>Storage unavailable. Changes may be lost after refresh.</p>
          )}
          <DashboardContext.Provider value={{ plans, open }}>
            {children}
          </DashboardContext.Provider>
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
