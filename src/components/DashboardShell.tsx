"use client";
import { record } from "@/utils/insights";
import { BrandMark, StickyHeader } from "@/components/BrandMark";
import { storeWorkspace, type loadWorkspace } from "@/lib/workspace";
import { Settings, type Profile } from "@/components/Settings";
import { AccountMenu } from "./AccountMenu";
import { Moon, Sun, Settings2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardContext } from "@/hooks/useDashboard";
import { useState, useEffect } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Layers, Plus } from "lucide-react";
import gsap from "gsap";
import type { Plan } from "@/types/subscription";

import { Transfer } from "./Transfer";
import { Commands } from "./Commands";
import { Editor } from "@/components/Editor";

import { tabs, icons } from "@/constants/navigation";
const paths = [
  "/dashboard",
  "/dashboard/subscriptions",
  "/dashboard/renewals",
  "/dashboard/savings",
];
export function DashboardShell({
  initialLight,
  children,
  initial,
}: {
  initialLight: boolean;
  children: React.ReactNode;
  initial: Awaited<ReturnType<typeof loadWorkspace>>;
}) {
  const [notificationSlot, mountNotifications] =
    useState<HTMLDivElement | null>(null);
  const [light, setLight] = useState(initialLight);
  const IconTheme = light ? Moon : Sun;
  const themeLabel = light ? "Switch to dark mode" : "Switch to light mode";
  const tab = paths.indexOf(usePathname());
  const [workspace, setWorkspace] = useState(initial);
  const { plans, profile } = workspace;
  const [edit, open] = useState<Plan | null | undefined>(
    initial.version === 0 ? null : undefined,
  );
  const [settings, toggle] = useState(false);
  const [removed, undo] = useState<Plan>();
  const [busy, setBusy] = useState(false);
  const [error, warn] = useState("");
  async function persist(list: Plan[], preferences: Profile = profile) {
    if (busy) return;
    if (list.length > 1000) {
      warn("Limit: 1,000 plans.");
      return;
    }
    setBusy(true);
    warn("");
    try {
      const tracked = record(plans, list, profile.timeline);
      list = tracked.plans;
      preferences = { ...preferences, timeline: tracked.timeline };
      if (
        new Blob([JSON.stringify({ plans: list, profile: preferences })]).size >
        850000
      ) {
        warn("Workspace full. Remove custom logos or reduce the import.");
        return;
      }
      const version = await storeWorkspace(initial.owner, workspace.version, {
        plans: list,
        profile: preferences,
      });
      if (!version) {
        warn("Your plans changed in another tab. Refresh to see them.");
        return;
      }
      const ids = new Set(list.map((p) => p.id));
      const deleted = plans.find((p) => !ids.has(p.id));
      if (deleted || list.some((p) => p.id === removed?.id)) undo(deleted);
      setWorkspace({
        ...workspace,
        version,
        plans: list,
        profile: preferences,
      });
      open(undefined);
      toggle(false);
      return true;
    } catch {
      warn("Changes weren't saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  const reduced = useReducedMotion() || profile.reduce;
  const loaded = workspace.plans.length > 0 || initial.version > 0;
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
      <div
        data-light={light}
        className="group/shell [&_button:focus-visible]:ring-2 [&_button:focus-visible]:ring-teal-500 [&_button:focus-visible]:ring-offset-2 min-h-screen data-[light=true]:bg-[#fff] bg-[#090a0c] bg-[url(./grain.svg)] pb-16 font-['DM_Sans_Variable'] text-[#102238] [&_button]:cursor-pointer"
      >
        <a
          href="#workspace"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-3"
        >
          Skip to workspace
        </a>
        <StickyHeader
          minimize={profile.reduce}
          className="sticky top-0 z-30 border-b border-white/10 group-data-[light=true]/shell:border-black/10 group-data-[light=true]/shell:bg-white bg-[#090a0c] bg-[url(./grain.svg)]"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-2 sm:px-3 py-4 sm:px-9 xl:flex-nowrap">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-white group-data-[light=true]/shell:text-slate-950 text-xl sm:text-2xl font-['DM_Sans_Variable'] font-extrabold tracking-[-1.2px]"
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
                        : "text-neutral-300 group-data-[light=true]/shell:text-slate-700")
                    }
                  >
                    {tab === i && (
                      <motion.span
                        layoutId="nav"
                        className="absolute inset-0 rounded-2xl bg-[#daf4eb] sm:rounded-full"
                      />
                    )}
                    <Icon className="relative" size={17} />
                    <span className="relative">{label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-0 sm:gap-1">
              <motion.button
                key={themeLabel}
                aria-label={themeLabel}

                whileTap={{ scale: 0.9 }}
                initial={{ rotate: -25 }}
                animate={{ rotate: 0 }}
                className="rounded-full p-2 text-white hover:bg-white/10 group-data-[light=true]/shell:text-slate-900"
                onClick={() => {
                  document.cookie =
                    "subtrack-theme=" +
                    (light ? "dark" : "light") +
                    "; Path=/dashboard; Max-Age=31536000; SameSite=Lax";
                  setLight(!light);
                }}
              >
                <IconTheme size={19} />
              </motion.button>
              <div className="mr-1.5" ref={mountNotifications} />
              <AccountMenu name={profile.name} email={initial.email} />
              <button
                aria-label="Workspace settings"
                className="rounded-full p-2 text-white group-data-[light=true]/shell:text-slate-900 hover:bg-white/10"
                onClick={() => toggle(true)}
              >
                <Settings2 size={19} />
              </button>
            </div>
          </div>
        </StickyHeader>
        <main
          id="workspace"
          tabIndex={-1}
          className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-9 sm:pt-10"
        >
          <DashboardContext.Provider
            value={{
              notificationSlot,
              plans,
              open,
              currency: profile.currency,
              timeline: profile.timeline,
              payments: profile.payments,
              savePayments: (payments) =>
                persist(plans, { ...profile, payments }),
              busy,
              failure: error,

              settings: () => toggle(true),
              budget: profile.budget,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1
                aria-label={loaded ? tabs[tab] : "Welcome"}
                className="text-2xl font-bold text-white group-data-[light=true]/shell:text-slate-950 tracking-[-1px] sm:text-[34px]"
              >
                <span className="mb-2 block text-sm font-semibold tracking-normal text-[#93dfca] group-data-[light=true]/shell:text-teal-800">
                  <span className="block max-w-[50vw] truncate">
                    {profile.name}
                  </span>
                </span>
                {loaded ? tabs[tab] : "Welcome"}
              </h1>
              <div className="flex items-center gap-1 sm:gap-2 text-white group-data-[light=true]/shell:text-slate-900">
                <Commands paths={paths} />
                <Transfer
                  plans={plans}
                  busy={busy}
                  save={persist}
                  failure={error}
                />
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => open(null)}
                  className="flex items-center gap-1 rounded-xl bg-[#97efd3] group-data-[light=true]/shell:bg-teal-900 group-data-[light=true]/shell:text-white px-2 sm:px-4 py-3 text-base font-semibold text-[#092d29] hover:bg-[#bcf6e4]"
                >
                  <Plus size={18} />
                  <span>
                    Add<span className="max-sm:sr-only"> subscription</span>
                  </span>
                </motion.button>
              </div>
            </div>
            {(removed || (error && !settings && edit === undefined)) && (
              <div className=" flex flex-wrap gap-2 rounded-xl bg-white px-4 py-2 text-sm">
                {removed && (
                  <button
                    className="max-w-full truncate underline"
                    disabled={busy}
                    onClick={() => void persist([removed, ...plans])}
                  >
                    Undo deletion of {removed.name}
                  </button>
                )}
                {error && !settings && edit === undefined && (
                  <span role="alert">{error}</span>
                )}
              </div>
            )}
            {loaded ? (
              children
            ) : (
              <section className="mx-auto max-w-xl rounded-3xl bg-white p-7 text-center sm:p-12">
                <h2 className="text-2xl font-bold">Track your first bill</h2>
                <p className="mt-3">
                  Add a subscription to see your spending and next payment.
                </p>
                <button
                  onClick={() => open(null)}
                  className="mt-6 rounded-xl bg-teal-900 px-5 py-3 font-semibold text-white"
                >
                  Enter your first bill
                </button>
              </section>
            )}
          </DashboardContext.Provider>
        </main>
        {settings && (
          <Settings
            needsVerification={initial.needsVerification}
            reminderStatus={initial.reminderStatus}
            email={initial.email}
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
