"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import AppShell, { displayName } from "@/components/AppShell";
import { Arrow, Check, Eyebrow } from "@/components/ui";
import { abilities } from "@/lib/config/battery";
import { actionsFor, levelFor } from "@/lib/config/tracking";
import { todayKey } from "@/lib/journal";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

const ease = [0.22, 1, 0.36, 1] as const;
const abilityName = (id: string) => abilities.find((a) => a.id === id)?.name ?? "Lifestyle";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Home() {
  const email = useStore((s) => s.user?.email);
  const { done, journal, points, toggleAction } = useTrack();
  const today = todayKey();
  const actions = actionsFor(today);
  const doneToday = done[today] ?? [];
  const journalDone = Boolean(journal[today]);
  const [open, setOpen] = useState<string | null>(null);
  const lvl = levelFor(points);
  const streak = 11 + (doneToday.length > 0 || journalDone ? 1 : 0);
  const allDone = actions.every((a) => doneToday.includes(a.id));

  return (
    <AppShell>
      {/* Journal nudge */}
      <Link href="/journal" className="group inline-flex items-center gap-2 text-[14px] text-ink/45 hover:text-ink">
        {journalDone ? (
          <>
            <Check /> Journal filled in today
          </>
        ) : (
          <>
            Did you fill in your journal today? <Arrow className="transition-transform group-hover:translate-x-1" />
          </>
        )}
      </Link>

      <h1 className="mt-6 font-display text-[44px] leading-[1.05] tracking-[-0.01em] md:text-[60px]">
        {greeting()}, {displayName(email)}.
      </h1>
      <p className="mt-2 text-[15px] text-ink/50">
        {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
      </p>

      {/* Progress strip */}
      <div className="mt-8 grid grid-cols-3 gap-2 md:gap-3">
        <div className="rounded-[20px] border border-ink/[0.09] p-4 md:p-5">
          <p className="text-[12px] uppercase tracking-[0.14em] text-ink/40">Streak</p>
          <p className="mt-2 font-display text-[24px] leading-none md:text-[32px]">{streak} days</p>
        </div>
        <div className="rounded-[20px] border border-ink/[0.09] p-4 md:p-5">
          <p className="text-[12px] uppercase tracking-[0.14em] text-ink/40">Points</p>
          <motion.p key={points} initial={{ y: -6, opacity: 0.3 }} animate={{ y: 0, opacity: 1 }} className="mt-2 font-display text-[24px] leading-none md:text-[32px]">
            {points}
          </motion.p>
        </div>
        <div className="rounded-[20px] bg-ink p-4 text-cream md:p-5">
          <p className="text-[12px] uppercase tracking-[0.14em] text-cream/40">Level {lvl.index + 1}</p>
          <p className="mt-2 font-display text-[18px] leading-none md:text-[26px]">{lvl.name}</p>
          <div className="mt-3 h-[3px] rounded-full bg-cream/15">
            <motion.div className="h-full rounded-full bg-garnet" animate={{ width: `${lvl.progress * 100}%` }} transition={{ duration: 0.8, ease }} />
          </div>
          {lvl.next && <p className="mt-2 text-[11px] text-cream/45">{lvl.next.min - points} pts to {lvl.next.name}</p>}
        </div>
      </div>

      {/* Today's actions */}
      <section className="mt-14">
        <div className="flex items-baseline justify-between">
          <Eyebrow>Today · {doneToday.filter((d) => actions.some((a) => a.id === d)).length} of 3</Eyebrow>
          <span className="text-[12px] text-ink/40">Picked for your profile</span>
        </div>
        <div className="mt-5 space-y-3">
          {actions.map((a, i) => {
            const on = doneToday.includes(a.id);
            const isOpen = open === a.id;
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.5, ease }}
                className={`rounded-[22px] border transition-colors ${on ? "border-ink/[0.06] bg-ink/[0.03]" : "border-ink/[0.1]"}`}
              >
                <div className="flex items-center gap-5 px-6 py-5">
                  <button
                    onClick={() => toggleAction(today, a.id, a.points)}
                    aria-label={on ? `Uncheck ${a.title}` : `Check ${a.title}`}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border-2 transition-all duration-300 ${
                      on ? "scale-105 border-garnet bg-garnet text-cream" : "border-ink/20 hover:border-ink"
                    }`}
                  >
                    {on && <Check />}
                  </button>
                  <button onClick={() => setOpen(isOpen ? null : a.id)} className="flex flex-1 items-center justify-between gap-4 text-left">
                    <span>
                      <span className={`block text-[17px] transition-colors ${on ? "text-ink/40 line-through decoration-ink/30" : ""}`}>{a.title}</span>
                      <span className="mt-0.5 block text-[12px] text-ink/45">
                        {a.source} · {abilityName(a.ability)} · +{a.points} pts
                      </span>
                    </span>
                    <motion.svg
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      viewBox="0 0 20 20"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="shrink-0 text-ink/35"
                    >
                      <path d="M5 8l5 5 5-5" />
                    </motion.svg>
                  </button>
                </div>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease }}
                      className="overflow-hidden"
                    >
                      <div className="ml-[76px] mr-6 border-t border-ink/[0.07] pb-6 pt-4">
                        <p className="text-[12px] uppercase tracking-[0.14em] text-garnet">Why it helps</p>
                        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink/70">{a.why}</p>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <span className="rounded-full border border-ink/12 px-3 py-1 text-[12px]">{a.effect}</span>
                          {a.href && (
                            <Link href={a.href} className="flex items-center gap-1.5 text-[13px] font-medium text-ink hover:text-garnet">
                              Do it now <Arrow />
                            </Link>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
        <AnimatePresence>
          {allDone && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 text-center font-display text-[22px]">
              All done for today. Your brain thanks you.
            </motion.p>
          )}
        </AnimatePresence>
      </section>

      {/* More training */}
      <section className="mt-16">
        <Link href="/train" className="group flex items-center justify-between rounded-[24px] bg-ink px-8 py-8 text-cream transition-colors hover:bg-ink/90">
          <div>
            <p className="text-[12px] uppercase tracking-[0.16em] text-cream/40">Want to do more today?</p>
            <p className="mt-2 font-display text-[30px] leading-tight">Train for 3 minutes</p>
            <p className="mt-1 text-[14px] text-cream/55">Mini-games picked for your attention and working memory.</p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-garnet transition-transform group-hover:translate-x-1">
            <Arrow />
          </span>
        </Link>
      </section>
    </AppShell>
  );
}
