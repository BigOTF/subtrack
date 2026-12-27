"use client";
import { CloudControls } from "@/components/CloudControls";
import { Settings, type Profile } from "@/components/Settings";
import { UserRound, Settings2 } from "lucide-react";
import { demo } from "@/constants/demo";
import { money } from "@/utils/billing";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardContext } from "@/hooks/useDashboard";
import { useState, useEffect } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Layers, Plus } from "lucide-react";
import { ScrollProgress } from "@/components/ScrollProgress";
import gsap from "gsap";
import { usePlans } from "@/hooks/usePlans";
import type { Plan } from "@/types/subscription";

import { Editor } from "@/components/Editor";

import { tabs, icons } from "@/constants/navigation";
const paths = [
  "/dashboard",
  "/dashboard/subscriptions",
  "/dashboard/renewals",
  "/dashboard/savings",
];
export default function Layout({ children }: { children: React.ReactNode }) {
  const tab = paths.indexOf(usePathname());
  const { plans, save, warning, space, cloud, failed } = usePlans();
  const [edit, open] = useState<Plan | null>();
  const [settings, toggle] = useState(false);
  const [accountProfile, updateAccount] = useState<Profile>();
  const [localProfile, setProfile] = useState<Profile>({
    name: "Demo",
    budget: 200,
  });
  const profile = cloud ? (accountProfile ?? cloud.profile) : localProfile;
  const [error, warn] = useState(false);
  const key =
    !cloud && space === "demo" ? "subtrack.demo.profile" : "subtrack.profile";
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setProfile(JSON.parse(raw));
    } catch {
      warn(true);
    }
  }, [key]);
  const reduced = useReducedMotion() || profile.reduce;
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
  if (failed)
    return (
      <main className="mx-auto max-w-xl space-y-5 p-8">
        <h1 className="text-3xl font-semibold">
          Account workspace unavailable
        </h1>
        <p>
          Check your session and database configuration. Your local plans have
          not changed.
        </p>
        <a className="underline" href="/account">
          Account
        </a>{" "}
        <a className="underline" href="/dashboard?workspace=demo">
          Explore demo
        </a>
      </main>
    );
  if (!plans)
    return (
      <main className="grid min-h-screen place-items-center text-[#07574e]">
        <Layers className="motion-safe:animate-pulse" />
      </main>
    );
  return (
    <MotionConfig reducedMotion={profile.reduce ? "always" : "user"}>
      <div className="min-h-screen bg-[#fbfcfc] bg-[url(./grain.svg)] pb-16 font-['Segoe_UI',Arial,sans-serif] text-[#17191a] [&_button]:cursor-pointer">
        <ScrollProgress minimize={profile.reduce} />
        <header className="sticky top-0 z-30 border-b border-black/7 bg-white bg-[url(./grain.svg)]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-4 sm:px-9 xl:flex-nowrap">
            <Link
              href="/"
              className="flex items-center gap-2 text-2xl font-['DM_Sans_Variable'] font-extrabold tracking-[-1.2px]"
            >
              <Layers className="size-9 rounded-xl bg-[#07574e] bg-[url(./grain.svg)] p-1.5 text-white" />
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
                className="flex items-center gap-2 rounded-full bg-[#e4f5f0] px-3 py-2 text-sm font-bold text-[#101414]"
                href={
                  !cloud && space === "demo"
                    ? "/dashboard?workspace=personal"
                    : "/dashboard?workspace=demo"
                }
              >
                {!cloud && space === "demo"
                  ? "Personal workspace"
                  : "Explore demo"}
              </a>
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
        </header>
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
              {tabs[tab]}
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
          {cloud && (
            <CloudControls
              owner={cloud.owner}
              version={cloud.version}
              plans={plans}
              profile={profile}
              importData={() => {
                try {
                  const raw = localStorage.getItem("subtrack.profile");
                  if (!raw) {
                    alert("No local workspace found.");
                    return;
                  }
                  const imported = JSON.parse(
                    localStorage.getItem("subtrack.personal") ?? "[]",
                  );
                  if (!Array.isArray(imported)) throw Error();
                  updateAccount(JSON.parse(raw));
                  save(imported);
                } catch {
                  warn(true);
                }
              }}
            />
          )}
          {(warning || error) && (
            <p>Storage unavailable. Changes may be lost after refresh.</p>
          )}
          <DashboardContext.Provider
            value={{
              plans,
              open,
              currency: profile.currency,

              settings: () => toggle(true),
              budget: profile.budget,
            }}
          >
            {children}
          </DashboardContext.Provider>
        </main>
        {settings && (
          <Settings
            profile={profile}
            close={() => toggle(false)}
            save={(value) => {
              if (cloud) {
                updateAccount(value);
                toggle(false);
                return;
              }
              setProfile(value);
              try {
                localStorage.setItem(key, JSON.stringify(value));
              } catch {
                warn(true);
              }
              toggle(false);
            }}
            reset={
              !cloud && space === "demo"
                ? () => {
                    save(demo(new Date()));
                    toggle(false);
                  }
                : undefined
            }
          />
        )}
        {edit !== undefined && (
          <Editor
            defaultCurrency={profile.currency}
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
