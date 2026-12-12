"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import AppShell, { displayName } from "@/components/AppShell";
import { FlameIcon, JournalIcon, TrainIcon, actionIcons } from "@/components/Icons";
import { LogoMark } from "@/components/Logo";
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
  const doneCount = actions.filter((a) => doneToday.includes(a.id)).length;
  const ptsToday = actions.filter((a) => doneToday.includes(a.id)).reduce((n, a) => n + a.points, 0) + (journalDone ? 20 : 0);

  return (
    <AppShell>
      {/* Today, at a glance */}
      <section className="pb-4 pt-2 text-center">
        <h1 className="font-display text-[34px] leading-tight md:text-[44px]">
          {greeting()}, {displayName(email)}
        </h1>

        <div className="relative mx-auto mt-12 h-[168px] w-[168px]">
          {/* Speech bubble */}
          <AnimatePresence mode="wait">
            <motion.span
              key={allDone ? "done" : doneCount ? "some" : "none"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="absolute -top-5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-4 py-2 text-[13px] text-cream shadow-lg"
            >
              {allDone ? "All done. Your brain thanks you." : doneCount ? `${3 - doneCount} to go today` : "Tick a challenge to earn points"}
              <span className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-ink" />
            </motion.span>
          </AnimatePresence>

          {/* Ring: one third per challenge */}
          <svg viewBox="0 0 168 168" className="absolute inset-0 -rotate-90">
            <circle cx="84" cy="84" r="74" fill="none" stroke="rgba(17,17,17,0.07)" strokeWidth="10" />
            <motion.circle
              cx="84"
              cy="84"
              r="74"
              fill="none"
              stroke="var(--color-garnet)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 74}
              animate={{ strokeDashoffset: 2 * Math.PI * 74 * (1 - doneCount / 3) }}
              initial={false}
              transition={{ duration: 0.9, ease }}
            />
          </svg>
          <div className="absolute inset-[22px] flex items-center justify-center rounded-full bg-cream shadow-[0_10px_30px_-12px_rgba(155,27,48,0.45)]">
            <motion.div animate={{ rotate: doneCount * 120 }} transition={{ duration: 0.9, ease }}>
              <LogoMark size={70} />
            </motion.div>
          </div>
        </div>

        <motion.p key={ptsToday} initial={{ y: -6, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className="mt-7 font-display text-[44px] leading-none md:text-[52px]">
          {ptsToday} pts today
        </motion.p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-[12px] md:gap-2 md:text-[13px]">
          <span className="flex items-center gap-1 rounded-full bg-cream px-3 py-1.5 shadow-sm">
            <FlameIcon size={16} className="text-garnet" /> {streak} days
          </span>
          <span className="rounded-full bg-cream px-3 py-1.5 shadow-sm">
            {doneCount}/3 done
          </span>
          <span className="rounded-full bg-cream px-3 py-1.5 shadow-sm">
            {lvl.name}
          </span>
        </div>
      </section>

      {/* Journal status, then today's challenges */}
      <section className="mt-10">
        <Link
          href="/journal"
          className="group mb-6 flex items-center justify-between gap-3 rounded-[22px] border border-ink/[0.07] bg-cream px-5 py-4 shadow-[0_6px_24px_-14px_rgba(17,17,17,0.25)]"
        >
          <span className="flex items-center gap-3 text-[15px]">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full ${journalDone ? "bg-garnet text-cream" : "bg-garnet/[0.09] text-garnet"}`}>
              {journalDone ? <Check /> : <JournalIcon size={17} />}
            </span>
            {journalDone ? "Journal filled in today" : "Did you fill in your journal today?"}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] text-ink/45 transition-colors group-hover:text-garnet">
            {journalDone ? "Open" : <>+{20} pts</>} <Arrow className="transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
        <div className="flex items-baseline justify-between px-1">
          <Eyebrow>Today&apos;s challenges</Eyebrow>
          <span className="text-[12px] text-ink/40">Picked for you</span>
        </div>
        <div className="mt-4 space-y-3">
          {actions.map((a, i) => {
            const on = doneToday.includes(a.id);
            const isOpen = open === a.id;
            const Icon = actionIcons[a.icon];
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.5, ease }}
                className={`rounded-[26px] border bg-cream shadow-[0_6px_24px_-14px_rgba(17,17,17,0.25)] transition-colors ${
                  on ? "border-garnet/25" : "border-ink/[0.07]"
                }`}
              >
                <div className="flex items-center gap-3 py-4 pl-4 pr-4 md:gap-4 md:pl-5 md:pr-5">
                  <button
                    onClick={() => toggleAction(today, a.id, a.points)}
                    aria-label={on ? `Uncheck ${a.title}` : `Check ${a.title}`}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                      on ? "scale-105 border-garnet bg-garnet text-cream" : "border-ink/20 hover:border-garnet"
                    }`}
                  >
                    {on && <Check />}
                  </button>
                  <button onClick={() => setOpen(isOpen ? null : a.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left md:gap-4">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] md:h-14 md:w-14 md:rounded-[18px] transition-colors ${
                        on ? "bg-garnet text-cream" : "bg-garnet/[0.09] text-garnet"
                      }`}
                    >
                      <Icon size={22} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] text-ink/45 md:text-[13px]">{a.source}</span>
                      <span className={`block text-[15px] font-medium leading-snug transition-colors md:text-[17px] ${on ? "text-ink/40 line-through decoration-ink/30" : ""}`}>
                        {a.title}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className={`font-display text-[18px] leading-none md:text-[22px] ${on ? "text-garnet" : ""}`}>+{a.points}</span>
                      <span className="hidden h-3 w-3 rounded-full bg-garnet md:block" />
                    </span>
                    <motion.svg animate={{ rotate: isOpen ? 90 : 0 }} viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="hidden shrink-0 text-ink/30 md:block">
                      <path d="M8 5l5 5-5 5" />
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
                      <div className="mx-5 border-t border-ink/[0.07] pb-6 pt-4 md:ml-[124px]">
                        <p className="text-[12px] uppercase tracking-[0.14em] text-garnet">Why it helps</p>
                        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink/70">{a.why}</p>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <span className="rounded-full bg-garnet/[0.08] px-3 py-1 text-[12px] text-garnet">{a.effect}</span>
                          <span className="text-[12px] text-ink/40">{abilityName(a.ability)}</span>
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
      </section>

      {/* More training */}
      <section className="mt-10">
        <Link
          href="/train"
          className="group flex items-center justify-between gap-4 rounded-[28px] border border-ink/[0.07] bg-[linear-gradient(120deg,rgba(155,27,48,0.10),rgba(155,27,48,0.02))] px-6 py-7 md:px-8"
        >
          <div className="flex items-center gap-4">
            <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-cream text-garnet shadow-sm md:flex">
              <TrainIcon size={26} />
            </span>
            <div>
              <p className="text-[12px] uppercase tracking-[0.16em] text-ink/45">Want to do more today?</p>
              <p className="mt-1.5 font-display text-[28px] leading-tight">Train for 3 minutes</p>
              <p className="mt-1 text-[14px] text-ink/55">Mini-games picked for your attention and working memory.</p>
            </div>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-garnet text-cream transition-transform group-hover:translate-x-1">
            <Arrow />
          </span>
        </Link>
      </section>
    </AppShell>
  );
}
