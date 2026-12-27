"use client";
import { BrandMark, StickyHeader } from "@/components/BrandMark";
import { storeWorkspace, type loadWorkspace } from "@/lib/workspace";
import { Settings, type Profile } from "@/components/Settings";
import { UserRound, Settings2 } from "lucide-react";
import { money } from "@/utils/billing";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardContext } from "@/hooks/useDashboard";
import { useState, useEffect } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Layers, Plus } from "lucide-react";
import gsap from "gsap";
import type { Plan } from "@/types/subscription";

import { Editor } from "@/components/Editor";

import { tabs, icons } from "@/constants/navigation";
const paths = [
  "/dashboard",
  "/dashboard/subscriptions",
  "/dashboard/renewals",
  "/dashboard/savings",
];
export function DashboardShell({
  children,
  initial,
}: {
  children: React.ReactNode;
  initial: Awaited<ReturnType<typeof loadWorkspace>>;
}) {
  const tab = paths.indexOf(usePathname());
  const [workspace, setWorkspace] = useState(initial);
  const { plans, profile } = workspace;
  const [edit, open] = useState<Plan | null | undefined>(
    initial.version === 0 ? null : undefined,
  );
  const [settings, toggle] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, warn] = useState("");
  async function persist(list: Plan[], preferences: Profile = profile) {
    if (busy) return;
    setBusy(true);
    warn("");
    try {
      const version = await storeWorkspace(initial.owner, workspace.version, {
        plans: list,
        profile: preferences,
      });
      if (!version) {
        warn("Another tab updated this account. Reload before saving again.");
        return;
      }
      setWorkspace({
        ...workspace,
        version,
        plans: list,
        profile: preferences,
      });
      open(undefined);
      toggle(false);
    } catch {
      warn("Could not save. Check your connection and sign-in, then retry.");
    } finally {
      setBusy(false);
    }
  }
  const reduced = useReducedMotion() || profile.reduce;
  const loaded = workspace.version > 0;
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
  return (
    <MotionConfig reducedMotion={profile.reduce ? "always" : "user"}>
      <div className="min-h-screen bg-[#fbfcfc] bg-[url(./grain.svg)] pb-16 font-['Segoe_UI',Arial,sans-serif] text-[#17191a] [&_button]:cursor-pointer">
        <StickyHeader
          minimize={profile.reduce}
          className="sticky top-0 z-30 border-b border-black/7 bg-white bg-[url(./grain.svg)]"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-4 sm:px-9 xl:flex-nowrap">
            <Link
              href="/"
              className="flex items-center gap-2 text-2xl font-['DM_Sans_Variable'] font-extrabold tracking-[-1.2px]"
            >
              <BrandMark />
              Subtrack
            </Link>
            <nav
              aria-label="Dashboard"
              className="order-last flex w-full justify-around gap-1 xl:order-none xl:w-auto"
            >
              {tabs.map((label, i) => {
                const Icon = icons[i];
                return (
                  <Link
                    href={paths[i]}
                    key={label}
                    aria-current={tab === i ? "page" : undefined}

                    className={
                      "relative flex flex-col items-center gap-1.5 rounded-full px-1 py-2 text-[13px] font-semibold sm:flex-row sm:px-3 sm:text-base " +
                      (tab === i
                        ? "text-[#101414]"
                        : "text-neutral-600 hover:text-[#07574e]")
                    }
                  >
                    {tab === i && (
                      <motion.span
                        layoutId="nav"
                        className="absolute inset-0 rounded-2xl bg-[#d4f2eb] bg-[url(./grain.svg)] sm:rounded-full"
                      />
                    )}
                    <Icon className="relative" size={17} />
                    <span className="relative">{label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-1">
              <a
                className="p-1 [[data-accounts=disabled]_&]:hidden"
                href="/account"
                aria-label="Account"
              >
                <UserRound size={20} />
              </a>
              <button
                aria-label="Workspace settings"
                className="rounded-full p-2 hover:bg-[#e4f5f0]"
                onClick={() => toggle(true)}
              >
                <Settings2 size={19} />
              </button>
            </div>
          </div>
        </StickyHeader>
        <main className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-9 sm:pt-10">
          <div className="flex items-center justify-between gap-2">
            <h1
              aria-label={tabs[tab]}
              className="text-xl font-bold tracking-[-1px] sm:text-[34px]"
            >
              <span className="mb-2 block text-sm font-semibold tracking-normal text-[#016e61]">
                <span className="block max-w-[40vw] truncate">
                  {profile.name} &middot;{" "}
                  {profile.budget
                    ? money(profile.budget, profile.currency) + " budget"
                    : (profile.currency ?? "USD")}
                </span>
              </span>
              {loaded ? tabs[tab] : "Welcome"}
            </h1>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => open(null)}
              className="flex items-center gap-1 rounded-xl bg-[#07574e] bg-[url(./grain.svg)] px-2 sm:px-4 py-3 text-base font-semibold text-white hover:bg-[#092d29]"
            >
              <Plus size={18} />
              <span>
                Add<span className="max-sm:sr-only"> subscription</span>
              </span>
            </motion.button>
          </div>
          <DashboardContext.Provider
            value={{
              plans,
              open,
              currency: profile.currency,

              settings: () => toggle(true),
              budget: profile.budget,
            }}
          >
            {loaded ? (
              children
            ) : (
              <section className="mx-auto max-w-xl rounded-3xl bg-white p-10 text-center">
                <h2 className="text-2xl font-bold">Track your first bill</h2>
                <p className="mt-3">
                  Add a subscription to see your spending and next payment.
                </p>
              </section>
            )}
          </DashboardContext.Provider>
        </main>
        {settings && (
          <Settings
            profile={profile}
            close={() => {
              if (!busy) {
                warn("");
                toggle(false);
              }
            }}
            save={(value) => void persist(plans, value)}
            busy={busy}
            error={error}
          />
        )}
        {edit !== undefined && (
          <Editor
            defaultCurrency={profile.currency}
            plan={edit ?? undefined}
            close={() => {
              if (!busy) {
                warn("");
                open(undefined);
              }
            }}
            busy={busy}
            error={error}
            save={(p) =>
              void persist(
                edit
                  ? plans.map((item) => (item.id === p.id ? p : item))
                  : [p, ...plans],
              )
            }
            remove={() =>
              void persist(plans.filter((item) => item.id !== edit?.id))
            }
          />
        )}
      </div>
    </MotionConfig>
  );
}
