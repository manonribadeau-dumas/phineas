"use client";

import { motion } from "framer-motion";
import FlowHeader from "@/components/FlowHeader";
import { Arrow, ButtonLink, Eyebrow } from "@/components/ui";
import { blocks, questions } from "@/lib/config/questionnaire";
import { useStore } from "@/lib/store";

export default function Welcome() {
  const goal = useStore((s) => s.goal);
  const qIndex = useStore((s) => s.qIndex);
  const started = qIndex > 0;

  return (
    <main className="min-h-screen">
      <FlowHeader step={2} />
      <section className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-32">
        <Eyebrow>Step 2 · Questionnaire</Eyebrow>
        <h1 className="mt-5 font-display text-[48px] leading-[1.05] tracking-[-0.01em] md:text-[72px]">Thanks, we got your goals.</h1>
        <p className="mt-6 max-w-xl text-[19px] font-light leading-relaxed text-ink/60">
          Take 15 minutes to answer this so we can build your path.
        </p>

        {goal && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.6 }}
            className="mt-10 rounded-[22px] border border-ink/[0.09] p-6"
          >
            <p className="text-[12px] uppercase tracking-[0.16em] text-ink/40">Your words</p>
            <p className="mt-2 font-display text-[22px] leading-snug">“{goal}”</p>
          </motion.div>
        )}

        <div className="mt-10 flex flex-wrap gap-2">
          {Object.values(blocks).map((b) => (
            <span key={b} className="rounded-full border border-ink/10 px-3 py-1 text-[12px] text-ink/50">
              {b}
            </span>
          ))}
        </div>

        <div className="mt-12 flex items-center gap-6">
          <ButtonLink href="/questionnaire" className="h-14 px-8 text-[16px]">
            {started ? "Resume" : "Start"} <Arrow />
          </ButtonLink>
          <span className="text-[13px] text-ink/45">{questions.length} questions · about 15 min · saved as you go</span>
        </div>
      </section>
    </main>
  );
}
