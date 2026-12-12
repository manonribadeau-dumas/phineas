"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import AppShell from "@/components/AppShell";
import { Arrow, Check, Eyebrow } from "@/components/ui";
import { abilities } from "@/lib/config/battery";
import { challenges, correlations, games, priorityAbilities } from "@/lib/config/tracking";
import { correlate } from "@/lib/correlations";
import { demoHistory } from "@/lib/journal";
import { useTrack } from "@/lib/trackStore";

const ease = [0.22, 1, 0.36, 1] as const;
const abilityName = (id: string) => abilities.find((a) => a.id === id)?.name ?? "Lifestyle";

export default function Train() {
  const { best, challenges: accepted, toggleChallenge, gamePlays = {} } = useTrack();
  // Each correlation in the journal is fed by one game: show what playing unlocks.
  const history = demoHistory(30);
  const links = correlations.map((c) => ({ c, res: correlate(c, history, gamePlays[c.game] ?? 0) }));
  const feeds = (gameId: string) => links.find((l) => l.c.game === gameId);
  // Games tied to the person's weakest abilities come first, tagged "For you".
  const sorted = [...games].sort((a, b) => {
    const pa = priorityAbilities.indexOf(a.ability);
    const pb = priorityAbilities.indexOf(b.ability);
    return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
  });

  return (
    <AppShell>
      <Eyebrow>Train</Eyebrow>
      <h1 className="mt-4 font-display text-[40px] leading-[1.05] md:text-[54px]">A few minutes, the right muscles.</h1>
      <p className="mt-3 max-w-xl text-[15px] text-ink/55">Games picked for your profile come first. Each one trains one ability.</p>

      {/* Nudge: games feed the correlations in the journal */}
      <section className="mt-8 rounded-[24px] border border-ink/[0.07] bg-[linear-gradient(120deg,rgba(155,27,48,0.10),rgba(155,27,48,0.02))] p-6 md:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-[24px] leading-snug">Your games feed your correlations.</p>
          <Link href="/journal" className="flex items-center gap-1.5 text-[13px] text-ink/55 hover:text-garnet">
            See them in My journal <Arrow />
          </Link>
        </div>
        <p className="mt-1 text-[14px] text-ink/55">Every game you play is one more point to see how your lifestyle moves your brain.</p>
        <div className="mt-5 grid gap-2 md:grid-cols-3">
          {links.map(({ c, res }) => {
            const game = games.find((g) => g.id === c.game)!;
            return (
              <Link
                key={c.id}
                href={`/train/${game.id}`}
                className="group flex items-center justify-between gap-3 rounded-[18px] bg-cream px-4 py-3 shadow-sm transition-shadow hover:shadow-md"
              >
                <span>
                  <span className="block text-[14px] font-medium">
                    {c.lifestyleLabel} ↔ {c.abilityLabel}
                  </span>
                  <span className={`block text-[12px] ${res.ready ? "text-ink/45" : "text-garnet"}`}>
                    {res.ready ? `Live · ${res.n} games of ${game.name}` : `${c.need - res.n} more ${game.name} to unlock`}
                  </span>
                </span>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${res.ready ? "bg-garnet/[0.09] text-garnet" : "bg-garnet text-cream"}`}>
                  {res.ready ? <Check /> : <Arrow />}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((g, i) => {
          const forYou = priorityAbilities.includes(g.ability);
          const b = best[g.id];
          return (
            <motion.div key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease }}>
              <Link
                href={`/train/${g.id}`}
                className={`group flex h-full flex-col rounded-[24px] p-7 transition-colors ${
                  forYou ? "bg-ink text-cream hover:bg-ink/90" : "border border-ink/[0.09] hover:border-ink/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[12px] uppercase tracking-[0.14em] ${forYou ? "text-cream/45" : "text-ink/40"}`}>{abilityName(g.ability)}</span>
                  {forYou && <span className="rounded-full bg-garnet px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em]">For you</span>}
                </div>
                <h2 className="mt-10 font-display text-[30px] leading-none">{g.name}</h2>
                <p className={`mt-3 text-[14px] leading-relaxed ${forYou ? "text-cream/60" : "text-ink/55"}`}>{g.description}</p>
                {feeds(g.id) && (
                  <p className={`mt-4 inline-flex w-fit rounded-full px-3 py-1 text-[11px] ${forYou ? "bg-cream/10 text-cream/75" : "bg-garnet/[0.08] text-garnet"}`}>
                    Feeds {feeds(g.id)!.c.lifestyleLabel} ↔ {feeds(g.id)!.c.abilityLabel}
                  </p>
                )}
                <div className={`mt-auto flex items-end justify-between pt-8 text-[13px] ${forYou ? "text-cream/70" : "text-ink/60"}`}>
                  <span>
                    {g.minutes} min
                    <span className="mx-2 opacity-40">·</span>
                    Best {b === undefined ? "—" : g.unit === "ms" ? `${b} ms` : `${b}%`}
                  </span>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform group-hover:translate-x-1 ${
                      forYou ? "bg-cream text-ink" : "bg-ink text-cream"
                    }`}
                  >
                    <Arrow />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </section>

      <section className="mt-16">
        <Eyebrow>Off-screen challenges</Eyebrow>
        <h2 className="mt-3 font-display text-[32px] leading-tight md:text-[40px]">Train in real life.</h2>
        <div className="mt-6 overflow-hidden rounded-[24px] border border-ink/[0.09]">
          {challenges.map((c, i) => {
            const on = accepted.includes(c.id);
            return (
              <div key={c.id} className={`flex items-center gap-5 px-6 py-5 ${i ? "border-t border-ink/[0.07]" : ""}`}>
                <div className="flex-1">
                  <p className="text-[16px] font-medium">{c.name}</p>
                  <p className="mt-0.5 text-[13px] text-ink/50">
                    {abilityName(c.ability)} · {c.duration} · {c.description}
                  </p>
                </div>
                <span className="hidden text-[13px] text-ink/45 sm:block">+{c.points} pts</span>
                <button
                  onClick={() => toggleChallenge(c.id)}
                  className={`flex h-10 items-center gap-2 rounded-full px-5 text-[13px] font-medium transition-colors ${
                    on ? "bg-ink text-cream" : "border border-ink/15 hover:border-ink"
                  }`}
                >
                  {on ? (
                    <>
                      <Check /> Accepted
                    </>
                  ) : (
                    "Accept"
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
