"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import FlowHeader from "@/components/FlowHeader";
import { Arrow, Button, Eyebrow } from "@/components/ui";
import { abilities, basePrice, domainToAbility, formatMinutes, recommendTests, totalMinutes } from "@/lib/config/battery";
import { buildSummary } from "@/lib/config/persona";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

const ease = [0.22, 1, 0.36, 1] as const;

// What we understood (one paragraph) + the cognitive functions we will analyse (read-only cards).
export default function Battery() {
  const router = useRouter();
  const { answers, goal, setSelectedTests } = useStore();
  const tests = recommendTests(answers);
  const mentioned = new Set((Array.isArray(answers.diff_domain) ? answers.diff_domain : []).map((d) => domainToAbility[d]));
  const minutes = totalMinutes(tests, []);
  // A member's 6-month re-test is included in the membership (Manon, 12/12).
  const { member, retest } = useTrack();
  const included = member && Boolean(retest);

  useEffect(() => {
    setSelectedTests(recommendTests(answers));
  }, [answers, setSelectedTests]);

  return (
    <main className="min-h-screen">
      <FlowHeader step={4} />

      {/* What we understood */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-36 md:px-10">
        <Eyebrow>{included ? "Your 6-month re-test" : "What we understood"}</Eyebrow>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="mt-6 max-w-4xl font-display text-[28px] leading-[1.25] tracking-[-0.01em] md:text-[38px]"
        >
          {buildSummary(answers)}
        </motion.p>
        {goal && <p className="mt-6 text-[15px] text-ink/45">You asked: “{goal.trim()}”</p>}
      </section>

      {/* Functions we will analyse */}
      <section className="mx-auto max-w-6xl px-6 pb-32 md:px-10">
        <Eyebrow>What we will analyse</Eyebrow>
        <h2 className="mt-4 font-display text-[38px] leading-tight md:text-[48px]">Five cognitive functions, measured for you.</h2>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {abilities.map((ab, i) => {
            const own = ab.tests.filter((t) => tests.includes(t.id));
            const isMentioned = mentioned.has(ab.id);
            return (
              <motion.div
                key={ab.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease, delay: 0.15 + i * 0.07 }}
                className={`flex flex-col rounded-[22px] p-7 ${isMentioned ? "bg-ink text-cream" : "border border-ink/[0.09]"}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[13px] ${isMentioned ? "text-cream/45" : "text-ink/40"}`}>0{i + 1}</span>
                  {isMentioned && (
                    <span className="rounded-full bg-garnet px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em]">You mentioned it</span>
                  )}
                </div>
                <h3 className="mt-6 font-display text-[28px] leading-tight">{ab.name}</h3>
                <p className={`mt-2 text-[14px] leading-relaxed ${isMentioned ? "text-cream/60" : "text-ink/55"}`}>{ab.tagline}</p>
                <ul className={`mt-auto space-y-1.5 border-t pt-4 text-[13px] ${isMentioned ? "border-cream/15 text-cream/70" : "border-ink/[0.08] text-ink/55"}`}>
                  {own.map((t) => (
                    <li key={t.id} className="flex justify-between gap-3">
                      <span>{t.name}</span>
                      <span className="tabular-nums">{t.minutes} min</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}

          {/* Session card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.15 + abilities.length * 0.07 }}
            className="flex flex-col rounded-[22px] bg-garnet p-7 text-cream"
          >
            <p className="text-[12px] uppercase tracking-[0.16em] text-cream/60">Your session</p>
            <p className="mt-4 font-display text-[52px] leading-none">{formatMinutes(minutes)}</p>
            <p className="mt-3 text-[14px] text-cream/75">
              {tests.length} tests by live video with Phineas, our AI guide · {included ? "Included" : `€${basePrice}`}
            </p>
            <Button kind="light" className="mt-auto w-full" onClick={() => router.push("/booking")}>
              Choose a time slot <Arrow />
            </Button>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
