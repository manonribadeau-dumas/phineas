"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FlowHeader from "@/components/FlowHeader";
import { LogoMark } from "@/components/Logo";
import { Check } from "@/components/ui";
import { analysisSteps } from "@/lib/config/mockdata";
import { detectRedFlags } from "@/lib/config/redflags";
import { useStore } from "@/lib/store";

const STEP_MS = 1300;

export default function Analysis() {
  const router = useRouter();
  const { answers, forcedOutcome, setOutcome } = useStore();
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (done < analysisSteps.length) {
      const t = setTimeout(() => setDone((d) => d + 1), STEP_MS);
      return () => clearTimeout(t);
    }
    const outcome = forcedOutcome === "auto" ? (detectRedFlags(answers).length ? "referral" : "clear") : forcedOutcome;
    setOutcome(outcome);
    const t = setTimeout(() => router.push(outcome === "referral" ? "/consult" : "/battery"), 700);
    return () => clearTimeout(t);
  }, [done, answers, forcedOutcome, setOutcome, router]);

  return (
    <main className="min-h-screen">
      <FlowHeader step={3} within={done / analysisSteps.length} />
      <section className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 9, ease: "linear" }}>
          <LogoMark size={72} strokeWidth={5} />
        </motion.div>
        <h1 className="mt-10 font-display text-[44px] leading-tight md:text-[56px]">Building your path…</h1>
        <p className="mt-3 text-[15px] text-ink/50">This takes a few seconds.</p>

        <ul className="mt-12 w-full max-w-sm space-y-4 text-left">
          {analysisSteps.map((s, i) => {
            const state = i < done ? "done" : i === done ? "active" : "todo";
            return (
              <motion.li
                key={s}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: state === "todo" ? 0.3 : 1, x: 0 }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                className="flex items-center gap-4 text-[16px]"
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-500 ${
                    state === "done" ? "border-ink bg-ink text-cream" : state === "active" ? "border-garnet" : "border-ink/20"
                  }`}
                >
                  {state === "done" && <Check />}
                  {state === "active" && (
                    <motion.span
                      className="h-2 w-2 rounded-full bg-garnet"
                      animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                      transition={{ repeat: Infinity, duration: 1.1 }}
                    />
                  )}
                </span>
                {s}
              </motion.li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
