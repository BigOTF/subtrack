import { useEffect, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { Layers, Plus, RotateCcw } from "lucide-react";
import { demo } from "@/constants/demo";
import { tabs, icons } from "@/constants/navigation";
import { DashboardContext } from "@/hooks/useDashboard";
import type { Plan } from "@/types/subscription";
import DashboardView from "./DashboardView";
import { Editor } from "./Editor";

const sampleDate = new Date(2026, 0, 1);
const initialPlans = demo(sampleDate);
export function DashboardPreview() {
  const [tab, navigate] = useState(0);
  const [edit, open] = useState<Plan | null>();
  const [plans, setPlans] = useState<Plan[]>();
  const [version, refresh] = useState(0);
  useEffect(() => setPlans(demo(new Date())), []);
  function reset() {
    setPlans(demo(new Date()));
    navigate(0);
    refresh((v) => v + 1);
  }
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Interactive dashboard preview"
        className="rounded-[26px] border border-black/10 bg-[#c5eee6] bg-[url(./grain.svg)] p-1.5 shadow-[0_24px_60px_-34px_#07483c77] sm:p-3 [&_button]:cursor-pointer"
      >
        <div className="overflow-hidden rounded-[20px] border border-black/10 bg-[#fbfcfc] bg-[url(./grain.svg)] text-left [zoom:.86] lg:[zoom:.8]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-white bg-[url(./grain.svg)] px-4 py-3 sm:px-7">
            <span className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
              <Layers className="size-8 rounded-lg bg-[#07574e] p-1.5 text-white" />
              Subtrack
            </span>
            <nav
              aria-label="Preview views"
              className="order-last flex w-full justify-between gap-1 md:order-none md:w-auto"
            >
              {tabs.map((label, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={label}
                    aria-pressed={i === tab}
                    onClick={() => navigate(i)}
                    className="relative flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-xs font-semibold sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
                  >
                    {i === tab && (
                      <motion.span
                        layoutId="preview-tab"
                        className="absolute inset-0 rounded-xl bg-[#d4f2eb] bg-[url(./grain.svg)] sm:rounded-full"
                      />
                    )}
                    <Icon className="relative" size={17} />
                    <span className="relative">{label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              onClick={reset}
              className="flex items-center gap-2 rounded-full border border-black/10 px-3 py-2 text-sm font-semibold hover:bg-teal-50"
            >
              <RotateCcw size={15} />
              Reset preview
            </button>
          </div>
          <div className="space-y-5 p-3 sm:p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {tabs[tab]}
              </h2>
              <button
                onClick={() => open(null)}
                className="flex items-center gap-1 rounded-xl bg-[#07574e] bg-[url(./grain.svg)] px-3 py-3 text-sm font-semibold text-white"
              >
                <Plus size={17} />
                Add subscription
              </button>
            </div>
            <DashboardContext.Provider
              value={{ plans: plans ?? initialPlans, open }}
            >
              <DashboardView
                key={version + "-" + tab}
                tab={tab}
                today={plans ? undefined : sampleDate}
                previewNavigate={navigate}
              />
            </DashboardContext.Provider>
          </div>
        </div>
        {plans && edit !== undefined && (
          <Editor
            plan={edit ?? undefined}
            close={() => open(undefined)}
            save={(p) => {
              setPlans(
                edit
                  ? plans.map((item) => (item.id === p.id ? p : item))
                  : [p, ...plans],
              );
              open(undefined);
            }}
            remove={() => {
              setPlans(plans.filter((item) => item.id !== edit?.id));
              open(undefined);
            }}
          />
        )}
      </section>
    </MotionConfig>
  );
}
