"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { GameEngine } from "@/components/Games";
import { Arrow, Button, Eyebrow } from "@/components/ui";
import { abilities } from "@/lib/config/battery";
import { games, points, correlations } from "@/lib/config/tracking";
import { correlate } from "@/lib/correlations";
import { demoHistory } from "@/lib/journal";
import { todayKey } from "@/lib/journal";
import { useTrack } from "@/lib/trackStore";

export default function Play() {
  const { id } = useParams<{ id: string }>();
  const game = games.find((g) => g.id === id);
  const { best, recordGame, gamePlays = {} } = useTrack();
  const corr = correlations.find((c) => c.game === id);
  const link = corr ? { c: corr, res: correlate(corr, demoHistory(30), gamePlays[corr.game] ?? 0) } : null;
  const [phase, setPhase] = useState<"intro" | "count" | "play" | "end">("intro");
  const [count, setCount] = useState(3);
  const [score, setScore] = useState<number | null>(null);
  const [prevBest, setPrevBest] = useState<number | undefined>(undefined);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) {
      setPhase("play");
      return;
    }
    const t = setTimeout(() => setCount(count - 1), 700);
    return () => clearTimeout(t);
  }, [phase, count]);

  if (!game)
    return (
      <AppShell>
        <p>Game not found.</p>
        <Link href="/train" className="underline">Back to Train</Link>
      </AppShell>
    );

  const ability = abilities.find((a) => a.id === game.ability)?.name;
  const fmt = (s?: number) => (s === undefined ? "—" : game.unit === "ms" ? `${s} ms` : `${s}%`);
  const newBest =
    score !== null && (prevBest === undefined || (game.higherIsBetter ? score > prevBest : score < prevBest));

  const start = () => {
    setPrevBest(best[game.id]);
    setCount(3);
    setScore(null);
    setRound((r) => r + 1);
    setPhase("count");
  };

  return (
    <AppShell>
      <Link href="/train" className="inline-flex items-center gap-2 text-[14px] text-ink/45 hover:text-ink">
        <Arrow className="rotate-180" /> Train
      </Link>
      <div className="mx-auto mt-6 max-w-xl">
        <AnimatePresence mode="wait">
          {phase === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Eyebrow>{ability} · {game.minutes} min</Eyebrow>
              <h1 className="mt-4 font-display text-[52px] leading-none">{game.name}</h1>
              <p className="mt-5 text-[17px] font-light leading-relaxed text-ink/65">{game.description}</p>
              <div className="mt-8 flex gap-3">
                <div className="flex-1 rounded-[20px] border border-ink/[0.09] p-5">
                  <p className="text-[12px] uppercase tracking-[0.14em] text-ink/40">Your best</p>
                  <p className="mt-2 font-display text-[30px]">{fmt(best[game.id])}</p>
                </div>
                <div className="flex-1 rounded-[20px] border border-ink/[0.09] p-5">
                  <p className="text-[12px] uppercase tracking-[0.14em] text-ink/40">Reward</p>
                  <p className="mt-2 font-display text-[30px]">+{points.game} pts</p>
                </div>
              </div>
              <Button onClick={start} className="mt-8 h-14 w-full text-[16px]">
                Play <Arrow />
              </Button>
              <p className="mt-3 text-center text-[12px] text-ink/40">Demo: compressed to about 30 seconds.</p>
            </motion.div>
          )}

          {phase === "count" && (
            <motion.div key="count" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-[420px] items-center justify-center">
              <motion.span key={count} initial={{ scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-display text-[120px] text-garnet">
                {count || "Go"}
              </motion.span>
            </motion.div>
          )}

          {phase === "play" && (
            <motion.div key={`play${round}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <GameEngine
                game={game}
                onFinish={(s) => {
                  setScore(s);
                  recordGame(todayKey(), game.id, s, game.higherIsBetter);
                  setPhase("end");
                }}
              />
            </motion.div>
          )}

          {phase === "end" && (
            <motion.div key="end" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center">
              <Eyebrow>{game.name}</Eyebrow>
              {newBest && (
                <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto mt-6 inline-block rounded-full bg-garnet px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-cream">
                  New personal best
                </motion.p>
              )}
              <p className="mt-6 font-display text-[96px] leading-none">{fmt(score ?? undefined)}</p>
              <p className="mt-4 text-[15px] text-ink/55">
                Previous best {fmt(prevBest)} · +{points.game} pts
              </p>
              {link && (
                <p className="mx-auto mt-5 max-w-sm rounded-full bg-garnet/[0.08] px-4 py-2 text-[13px] text-garnet">
                  {link.res.ready
                    ? `One more point for ${link.c.lifestyleLabel} ↔ ${link.c.abilityLabel} in your journal.`
                    : `${link.c.need - link.res.n} more to unlock ${link.c.lifestyleLabel} ↔ ${link.c.abilityLabel}.`}
                </p>
              )}
              <div className="mt-10 flex justify-center gap-3">
                <Button onClick={start}>Play again</Button>
                <Link href="/train" className="inline-flex h-12 items-center rounded-full border border-ink/15 px-6 text-[15px] font-medium hover:bg-ink/[0.04]">
                  Back to Train
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
