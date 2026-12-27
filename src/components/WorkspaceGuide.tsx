import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const questions = [
  [
    "How do I add my first subscription?",
    "Choose a display currency, then enter the service name, price and next billing date. Choose monthly or yearly billing. You can add more services whenever you like.",
  ],
  [
    "Do I need to connect my bank?",
    "No. You enter each subscription yourself. Subtrack never asks for bank credentials or card details.",
  ],
  [
    "How are yearly plans counted?",
    "A $120 yearly plan adds $10 to your monthly average. On the Renewals page you’ll see the full $120 due on the billing date.",
  ],
  [
    "Will my demo changes carry over?",
    "Your personal workspace starts empty. Preview edits stay on this page, and the demo workspace keeps its own list.",
  ],
  [
    "Where is my data saved?",
    "Local plans stay in this browser. Clearing site data removes them. With an account, use Save to account to keep a separate copy in Neon.",
  ],
] as const;

export function WorkspaceGuide() {
  const [active, setActive] = useState<number | null>(0);
  const reduced = useReducedMotion();
  return (
    <section
      id="how"
      aria-labelledby="guide-title"
      className="mx-auto grid max-w-6xl items-start gap-10 px-6 pt-10 pb-20 sm:px-10 sm:pt-16 sm:pb-24 lg:grid-cols-[.85fr_1.15fr] lg:gap-20"
    >
      <div className="text-center lg:pt-4 lg:text-left">
        <h2
          id="guide-title"
          className="text-[clamp(2.8rem,5vw,4.5rem)] leading-[1.04] font-semibold tracking-[-.065em]"
        >
          Make it{" "}
          <em className="font-serif font-normal text-[#07695d]">yours.</em>
        </h2>
        <p className="mx-auto mt-4 max-w-sm text-base leading-relaxed text-neutral-600 lg:mx-0">
          Start with one bill you already pay. You can track it here without
          creating an account.
        </p>
        <a
          href="/dashboard?workspace=personal"
          className="group mt-7 inline-flex items-center gap-3 rounded-full bg-[#07574e] bg-[url(./grain.svg)] px-6 py-3.5 font-semibold text-white hover:bg-[#092d29]"
        >
          Open my workspace{" "}
          <ArrowRight
            size={17}
            className="motion-safe:transition-transform group-hover:translate-x-1"
          />
        </a>
      </div>
      <div className="border-t border-black/15">
        {questions.map(([question, answer], i) => {
          const expanded = active === i;
          return (
            <div className="border-b border-black/15" key={question}>
              <h3>
                <button
                  type="button"
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left font-semibold tracking-tight hover:text-[#07695d] sm:text-lg"
                  aria-expanded={expanded}
                  aria-controls={"answer-" + i}
                  onClick={() => setActive(expanded ? null : i)}
                >
                  {question}
                  <motion.span
                    aria-hidden
                    animate={{ rotate: expanded ? 45 : 0 }}
                    transition={{ duration: reduced ? 0 : 0.2 }}
                    className={
                      "grid size-8 shrink-0 place-items-center rounded-full " +
                      (expanded
                        ? "bg-[#c5eee6] bg-[url(./grain.svg)] text-[#07574e]"
                        : "group-hover:bg-black/5")
                    }
                  >
                    <Plus size={18} />
                  </motion.span>
                </button>
              </h3>
              <motion.div
                id={"answer-" + i}
                aria-hidden={!expanded}
                initial={false}
                animate={{
                  height: expanded ? "auto" : 0,
                  opacity: expanded ? 1 : 0,
                }}
                transition={{ duration: reduced ? 0 : 0.22 }}
                className="overflow-hidden"
              >
                <p className="max-w-lg pr-6 pb-6 leading-relaxed text-neutral-600">
                  {answer}
                </p>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
