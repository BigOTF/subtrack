"use client";
import { SavingsPreview } from "@/components/SavingsPreview";
import Link from "next/link";
import { Layers, ArrowUpRight, ArrowRight } from "lucide-react";
import { RenewalPreview } from "@/components/RenewalPreview";

import { ScrollProgress } from "@/components/ScrollProgress";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "framer-motion";

export default function Landing() {
  const hero = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-rise]", {
        opacity: 0,
        y: 16,
        duration: 0.65,
        stagger: 0.1,
        clearProps: "all",
      });
    }, hero);
    return () => ctx.revert();
  }, [reduce]);
  return (
    <main className="min-h-screen bg-[#eeeae1] font-['DM_Sans_Variable'] text-[#302f29]">
      <ScrollProgress />
      <header className="mx-auto flex h-20 max-w-6xl border-b border-stone-400/40 items-center justify-between px-5 sm:px-10">
        <div className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Layers className="size-9 rounded-xl bg-[#434e40] p-1.5 text-[#faf7ef]" />
          Subtrack
        </div>
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-sm font-bold"
        >
          Open dashboard <ArrowUpRight size={17} />
        </Link>
      </header>

      <section
        ref={hero}
        className="mx-auto max-w-6xl px-5 pt-14 pb-10 sm:pt-20"
      >
        <div className="text-center">
          <h1
            data-rise
            className="text-[clamp(2.4rem,7.6vw,6.7rem)] leading-[1.01] font-semibold tracking-[-.072em]"
          >
            Your subscriptions,
            <br />
            <em className="font-serif font-normal tracking-[-.055em] text-[#765541]">
              in plain sight.
            </em>
          </h1>
          <p
            data-rise
            className="mx-auto mt-6 max-w-[29rem] text-base leading-relaxed text-stone-600 sm:text-lg"
          >
            See upcoming bills, track monthly spending and check how much you
            could save by dropping a plan.
          </p>
          <div
            data-rise
            className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6"
          >
            <a
              href="/dashboard?workspace=personal"
              className="flex items-center gap-3 rounded-full bg-[#353d32] px-6 py-3.5 font-semibold text-[#faf7ef] hover:bg-stone-800"
            >
              Get started <ArrowRight size={17} />
            </a>
            <a
              href="/dashboard?workspace=demo"
              className="flex items-center gap-1.5 py-3 font-semibold hover:underline"
            >
              Explore demo <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <div data-rise className="mt-14 sm:mt-16">
          <RenewalPreview />
        </div>
      </section>
      <section id="how" className="mx-auto max-w-5xl px-5 py-16">
        <h2 className="text-4xl font-semibold tracking-tight">
          A clearer monthly total
        </h2>
        <p className="mt-4 max-w-xl leading-relaxed">
          Enter each service and its billing date. Subtrack counts a $120 yearly
          subscription as $10 per month and shows the full $120 on its renewal
          date.
        </p>
        <SavingsPreview />
      </section>
      <footer className="mx-auto flex max-w-6xl justify-between border-t border-[#282e25]/10 px-6 py-8 text-sm">
        <b>Subtrack</b>Stored in this browser
      </footer>
    </main>
  );
}
