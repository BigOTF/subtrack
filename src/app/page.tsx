"use client";
import { SavingsPreview } from "@/components/SavingsPreview";
import Link from "next/link";
import { Layers, ArrowUpRight, ArrowRight, CalendarDays } from "lucide-react";
import { Landscape } from "@/components/Landscape";
import { Brand } from "@/components/Brand";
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
    <main className="min-h-screen bg-[#fafbf7] font-['DM_Sans_Variable'] text-[#103e35]">
      <ScrollProgress />
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-10">
        <div className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Layers className="size-9 rounded-xl bg-teal-800 p-1.5 text-white" />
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
        className="relative isolate mx-auto max-w-[1540px] overflow-hidden bg-[#dcf3e9] sm:w-[97%] sm:rounded-[36px]"
      >
        <div className="absolute inset-0 -z-20 max-lg:top-[38%] max-lg:-left-[65%]">
          <Landscape />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-[#dcf3e9] via-[#dcf3e9]/50 to-transparent lg:bg-linear-to-r lg:via-[#dcf3e9]/85 lg:via-35% lg:to-70%" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-14 sm:px-12 lg:grid-cols-[1.25fr_1fr] lg:py-28">
          <div>
            <h1
              data-rise
              className="text-[clamp(3rem,6.6vw,6.4rem)] leading-[.99] font-semibold tracking-[-.075em]"
            >
              Every renewal.
              <br />
              <em className="font-serif font-normal tracking-[-.065em]">
                In plain sight.
              </em>
            </h1>
            <p data-rise className="mt-6 max-w-[26rem] text-lg leading-relaxed">
              See what you pay each month, when your next bill lands and how
              much you could save.
            </p>
            <div data-rise className="mt-8 flex flex-wrap items-center gap-5">
              <a
                className="flex items-center gap-3 rounded-full bg-[#0d5245] px-6 py-4 font-semibold text-white hover:bg-teal-950"
                href="/dashboard?workspace=demo"
              >
                Explore demo <ArrowRight size={18} />
              </a>
              <a
                href="/dashboard?workspace=personal"
                className="font-semibold underline underline-offset-4"
              >
                Personal workspace
              </a>
            </div>
          </div>
          <div
            data-rise
            className="mx-auto w-full max-w-[365px] rounded-[28px] border border-white bg-white/95 p-6 shadow-[0_24px_60px_-18px_#08382b60] lg:mt-16"
          >
            <div className="mb-3 flex items-center gap-2 text-sm font-bold">
              <CalendarDays size={18} />
              Upcoming renewals
            </div>
            {[
              ["Spotify", "Tomorrow", "$11.99"],
              ["Netflix", "In 3 days", "$17.99"],
              ["Figma", "In 5 days", "$16.00"],
            ].map(([name, date, price]) => (
              <div
                key={name}
                className="flex items-center gap-3 border-b border-black/8 py-4"
              >
                <Brand name={name} />
                <div>
                  <b>{name}</b>
                  <p className="text-xs text-teal-950/75">{date}</p>
                </div>
                <b className="ml-auto">{price}</b>
              </div>
            ))}
            <div className="flex justify-between pt-5 text-sm">
              Next 7 days <b>$45.98</b>
            </div>
          </div>
        </div>
      </section>
      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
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
      <footer className="mx-auto flex max-w-6xl justify-between border-t border-teal-950/10 px-6 py-8 text-sm">
        <b>Subtrack</b>Stored in this browser
      </footer>
    </main>
  );
}
