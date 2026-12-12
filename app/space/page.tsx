"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Logo, { LogoMark } from "@/components/Logo";
import { Arrow, ButtonLink, Check, Eyebrow } from "@/components/ui";
import { addOns, allTests, formatMinutes, totalMinutes } from "@/lib/config/battery";
import { buildInsights } from "@/lib/config/persona";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

// Personal space: where the person lands after the session, and when they come back.
export default function Space() {
  const { user, goal, answers, selectedTests, addOns: chosen, slot, sessionDone, resultsReady } = useStore();
  // Members have one home: the app.
  const router = useRouter();
  const member = useTrack((t) => t.member);
  useEffect(() => {
    if (member) router.replace("/home");
  }, [member, router]);
  const tests = allTests.filter((t) => selectedTests.includes(t.id));
  const insights = buildInsights(answers);

  const steps = [
    { label: "Your goals", done: Boolean(goal) },
    { label: "Questionnaire", done: Object.keys(answers).length > 0 },
    { label: "Battery chosen", done: tests.length > 0 },
    { label: slot ? `Session booked · ${slot.day} ${slot.date}, ${slot.time}` : "Session booked", done: Boolean(slot) },
    { label: "Tests completed", done: sessionDone },
    { label: "Your cognitive profile", done: resultsReady },
  ];

  return (
    <main className="min-h-screen">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-10">
        <Link href="/">
          <Logo />
        </Link>
        <span className="text-[13px] text-ink/50">{user?.email}</span>
      </nav>

      <section className="mx-auto max-w-6xl px-6 pb-12 pt-10 md:px-10">
        <Eyebrow>Your space</Eyebrow>
        <h1 className="mt-5 max-w-3xl font-display text-[44px] leading-[1.06] tracking-[-0.01em] md:text-[64px]">
          {resultsReady ? "Your results are ready." : sessionDone ? "We’re analysing your results." : slot ? "You’re all set for your session." : "Your path, so far."}
        </h1>
        <p className="mt-5 max-w-xl text-[17px] font-light leading-relaxed text-ink/60">
          {resultsReady
            ? "Your answer, your cognitive profile, and what to change in your day. Take ten minutes, it’s worth it."
            : sessionDone
            ? "Your cognitive profile and your first recommendations will be ready within 48 hours. We’ll let you know by email."
            : "Everything is saved. Pick up where you left off whenever you want."}
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-28 md:grid-cols-[1.3fr_1fr] md:px-10">
        {/* Results card */}
        <div className="flex flex-col justify-between rounded-[24px] bg-ink p-8 text-cream md:min-h-[360px]">
          <div className="flex items-start justify-between">
            <p className="text-[12px] uppercase tracking-[0.16em] text-cream/40">Your cognitive profile</p>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 14, ease: "linear" }}>
              <LogoMark size={44} strokeWidth={5} />
            </motion.div>
          </div>
          <div>
            <p className="font-display text-[34px] leading-tight">{resultsReady ? "Ready" : sessionDone ? "In analysis" : "Not started yet"}</p>
            <div className="mt-5 h-[3px] w-full rounded-full bg-cream/10">
              <motion.div
                className="h-full rounded-full bg-garnet"
                initial={{ width: 0 }}
                animate={{ width: resultsReady ? "100%" : sessionDone ? "62%" : "0%" }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <p className="mt-3 text-[13px] text-cream/50">
              {sessionDone
                ? `${tests.length} tests recorded · ${formatMinutes(totalMinutes(selectedTests, chosen))} of data`
                : "Available after your session"}
            </p>
            {resultsReady && (
              <ButtonLink href="/results" kind="primary" className="mt-6">
                See my results <Arrow />
              </ButtonLink>
            )}
            {!sessionDone && slot && (
              <ButtonLink href="/session" kind="light" className="mt-6">
                Join my session <Arrow />
              </ButtonLink>
            )}
          </div>
        </div>

        {/* Path */}
        <div className="rounded-[24px] border border-ink/[0.09] p-8">
          <p className="text-[12px] uppercase tracking-[0.16em] text-ink/40">Your path</p>
          <ol className="mt-6 space-y-4">
            {steps.map((s) => (
              <li key={s.label} className={`flex items-center gap-3 text-[15px] ${s.done ? "" : "text-ink/40"}`}>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    s.done ? "border-ink bg-ink text-cream" : "border-ink/20"
                  }`}
                >
                  {s.done && <Check />}
                </span>
                {s.label}
              </li>
            ))}
          </ol>
        </div>

        {goal && (
          <div className="rounded-[24px] border border-ink/[0.09] p-8">
            <p className="text-[12px] uppercase tracking-[0.16em] text-ink/40">Your question</p>
            <p className="mt-4 font-display text-[24px] leading-snug">“{goal}”</p>
            {insights.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {insights.map((i) => (
                  <span key={i} className="rounded-full border border-ink/12 px-3 py-1 text-[13px]">
                    {i}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="rounded-[24px] border border-ink/[0.09] p-8">
          <p className="text-[12px] uppercase tracking-[0.16em] text-ink/40">Your battery</p>
          <ul className="mt-5 space-y-2 text-[14px]">
            {tests.map((t) => (
              <li key={t.id} className="flex justify-between">
                <span>{t.name}</span>
                <span className="text-ink/45">{t.minutes} min</span>
              </li>
            ))}
            {addOns
              .filter((a) => chosen.includes(a.id))
              .map((a) => (
                <li key={a.id} className="flex justify-between text-ink/70">
                  <span>{a.name}</span>
                  <span className="text-ink/45">option</span>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
