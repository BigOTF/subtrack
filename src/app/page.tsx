"use client";
import { BrandMark, StickyHeader } from "@/components/BrandMark";
import { WorkspaceGuide } from "@/components/WorkspaceGuide";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { DashboardPreview } from "@/components/DashboardPreview";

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
    <main className="min-h-screen bg-[#fbfcfc] bg-[url(./grain.svg)] font-['DM_Sans_Variable'] text-[#17191a]">
      <StickyHeader className="sticky top-0 z-30 border-b border-black/10 bg-[#fbfcfc] bg-[url(./grain.svg)]">
        <div className="mx-auto flex h-16 sm:h-20 max-w-6xl items-center justify-between px-5 sm:px-10">
          <div className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <BrandMark />
            Subtrack
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/account"
              className="text-sm font-semibold text-teal-900 [[data-accounts=disabled]_&]:hidden"
            >
              Account
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-sm font-bold"
            >
              <span className="hidden sm:inline">Open</span> dashboard{" "}
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </StickyHeader>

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
            <em className="font-serif font-normal tracking-[-.055em] text-[#07695d]">
              in plain sight.
            </em>
          </h1>
          <p
            data-rise
            className="mx-auto mt-6 max-w-[29rem] text-base leading-relaxed text-neutral-600 sm:text-lg"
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
              className="flex items-center gap-3 rounded-full bg-[#0d0e0e] bg-[url(./grain.svg)] px-6 py-3.5 font-semibold text-white hover:bg-neutral-800"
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
        <div data-rise className="mt-10 sm:mt-12">
          <DashboardPreview />
        </div>
      </section>
      <WorkspaceGuide />
      <footer className="mx-auto flex max-w-6xl flex-wrap gap-4 items-center justify-between border-t border-[#092d29]/10 px-6 py-8 text-sm">
        <b className="flex items-center gap-2">
          <BrandMark />
          Subtrack
        </b>
        <span>Developed by Olamide Olorunfemi</span>
      </footer>
    </main>
  );
}
