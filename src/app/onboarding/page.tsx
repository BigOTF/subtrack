"use client";
import type { Currency } from "@/types/subscription";
import { useState, useEffect } from "react";
import { motion, MotionConfig } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { Editor } from "@/components/Editor";
import { ProfileFields } from "@/components/ProfileFields";
import { money } from "@/utils/billing";
import type { Plan } from "@/types/subscription";
export default function Onboarding() {
  const [currency, change] = useState<Currency>("NGN");
  const [profile, set] = useState({
    name: "",
    budget: 0,
    currency: "NGN" as Currency,
  });
  const [step, next] = useState(false);
  const [editing, edit] = useState(false);
  const [error, warn] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem("subtrack.profile"))
        location.replace("/dashboard?workspace=personal");
    } catch {
      warn(true);
    }
  }, []);
  function finish(plan?: Plan) {
    try {
      const existing = JSON.parse(
        localStorage.getItem("subtrack.personal") ?? "[]",
      );
      localStorage.setItem(
        "subtrack.personal",
        JSON.stringify(plan ? [plan, ...existing] : existing),
      );
      localStorage.setItem("subtrack.profile", JSON.stringify(profile));
      localStorage.setItem("subtrack.workspace", "personal");
      location.assign("/dashboard");
    } catch {
      warn(true);
      edit(false);
    }
  }
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative isolate grid min-h-svh place-items-center bg-[#f9fbfb] bg-[url(./grain.svg)] px-4 py-12 font-['DM_Sans_Variable'] text-[#101414]">
        <div className="w-full max-w-md rounded-[32px] bg-white bg-[url(./grain.svg)] p-7 shadow-xl sm:p-10">
          <Link href="/" className="flex items-center gap-2 text-sm">
            <ArrowLeft size={16} />
            Subtrack
          </Link>
          <div className="my-7 h-1 rounded-full bg-[#e4f5f0]">
            <motion.div
              initial={false}
              animate={{ width: step ? "100%" : "50%" }}
              className="h-full rounded-full bg-[#016e61]"
            />
          </div>
          {!step ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                set({
                  currency,
                  name: String(data.get("name")).trim(),
                  budget: Number(data.get("budget")),
                });
                next(true);
              }}
            >
              <h1 className="mb-3 text-3xl font-bold tracking-tight">
                Set up your workspace
              </h1>
              <p className="mb-7 text-sm">
                Your workspace stays in this browser. You can adjust your budget
                anytime.
              </p>
              <ProfileFields
                currency={currency}
                change={change}
                name={profile.name}
                budget={
                  currency === profile.currency ? profile.budget || "" : ""
                }
              />
              <button className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0d0e0e] bg-[url(./grain.svg)] p-4 font-semibold text-white">
                Continue <ArrowRight size={18} />
              </button>
            </form>
          ) : (
            <>
              <h1 className="break-words text-3xl font-bold tracking-tight">
                Ready, {profile.name}?
              </h1>
              <p className="mt-4">
                {profile.budget
                  ? "Your budget is " +
                    money(profile.budget, currency) +
                    " per month."
                  : "Your totals will appear in " + currency + "."}{" "}
                Add a service now or start with an empty list.
              </p>
              <button
                onClick={() => edit(true)}
                className="my-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0d0e0e] bg-[url(./grain.svg)] p-4 font-semibold text-white"
              >
                <Plus size={18} />
                Add first service
              </button>
              <div className="flex justify-between text-sm font-semibold">
                <button className="cursor-pointer" onClick={() => next(false)}>
                  Back
                </button>
                <button className="cursor-pointer" onClick={() => finish()}>
                  Skip for now
                </button>
              </div>
            </>
          )}
          {editing && (
            <Editor
              defaultCurrency={currency}
              close={() => edit(false)}
              remove={() => {}}
              save={finish}
            />
          )}
          {error && (
            <p role="alert">Enable local storage to save your workspace.</p>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}
