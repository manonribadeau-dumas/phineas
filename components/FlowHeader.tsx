"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Logo from "./Logo";

export const flowSteps = ["Your goals", "Questionnaire", "Analysis", "Your battery", "Session"];

// Discreet header for the journey: logo, step label, thin progress line.
// `step` is 1-based; `within` (0..1) is the progress inside the current step.
export default function FlowHeader({ step, within = 0, dark = false }: { step: number; within?: number; dark?: boolean }) {
  const pct = ((step - 1 + Math.min(Math.max(within, 0), 1)) / flowSteps.length) * 100;
  return (
    <header className={`fixed inset-x-0 top-0 z-30 backdrop-blur-md ${dark ? "bg-ink/80" : "bg-cream/85"}`}>
      <div className={`h-[2px] w-full ${dark ? "bg-cream/10" : "bg-ink/[0.06]"}`}>
        <motion.div className="h-full bg-garnet" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 md:px-10">
        <Link href="/" aria-label="Phineas home">
          <Logo variant="garnet" dark={dark} />
        </Link>
        <ol className="hidden items-center gap-6 md:flex">
          {flowSteps.map((s, i) => {
            const n = i + 1;
            const state = n < step ? "done" : n === step ? "current" : "todo";
            return (
              <li
                key={s}
                className={`text-[12px] tracking-wide transition-colors ${
                  state === "current" ? (dark ? "text-cream" : "text-ink") : dark ? "text-cream/35" : "text-ink/35"
                }`}
              >
                <span className={state === "current" ? "text-garnet" : ""}>{String(n).padStart(2, "0")}</span> {s}
              </li>
            );
          })}
        </ol>
        <span className={`text-[12px] md:hidden ${dark ? "text-cream/50" : "text-ink/50"}`}>
          {step} / {flowSteps.length}
        </span>
      </div>
    </header>
  );
}
