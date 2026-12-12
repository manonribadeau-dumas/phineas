"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import FlowHeader from "@/components/FlowHeader";
import { Arrow, Button, Check, Eyebrow } from "@/components/ui";
import {
  abilities,
  addOns,
  basePrice,
  formatMinutes,
  maxTotalMinutes,
  minTotalMinutes,
  recommendTests,
  totalMinutes,
  totalPrice,
} from "@/lib/config/battery";
import { buildInsights } from "@/lib/config/persona";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Battery() {
  const router = useRouter();
  const { answers, goal, selectedTests, setSelectedTests, toggleTest, addOns: chosen, toggleAddOn } = useStore();
  const recommended = recommendTests(answers);

  useEffect(() => {
    if (selectedTests.length === 0) setSelectedTests(recommendTests(answers));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const insights = buildInsights(answers);
  const minutes = totalMinutes(selectedTests, chosen);
  // A member's 6-month re-test is included: only the optional devices are paid.
  const { member, retest } = useTrack();
  const included = member && Boolean(retest);
  const price = included ? totalPrice(chosen) - basePrice : totalPrice(chosen);
  const ok = minutes >= minTotalMinutes && minutes <= maxTotalMinutes;
  const barPct = Math.min(100, (minutes / maxTotalMinutes) * 100);

  return (
    <main className="min-h-screen">
      <FlowHeader step={4} />

      {/* What we understood */}
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-36 md:px-10">
        <Eyebrow>{included ? "Your 6-month re-test" : "What we understood"}</Eyebrow>
        <h1 className="mt-5 max-w-4xl font-display text-[44px] leading-[1.06] tracking-[-0.01em] md:text-[64px]">
          You carry a heavy load, and you want to stay sharp under it.
        </h1>
        <div className="mt-12 grid gap-4 md:grid-cols-[1.2fr_1fr]">
          {goal && (
            <div className="rounded-[22px] bg-ink p-8 text-cream">
              <p className="text-[12px] uppercase tracking-[0.16em] text-cream/40">In your words</p>
              <p className="mt-4 font-display text-[28px] leading-snug">“{goal}”</p>
            </div>
          )}
          <div className="rounded-[22px] border border-ink/[0.09] p-8">
            <p className="text-[12px] uppercase tracking-[0.16em] text-ink/40">Your profile</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(insights.length ? insights : ["Balanced routine"]).map((i, n) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + n * 0.06, ease }}
                  className="rounded-full border border-ink/12 px-3.5 py-1.5 text-[14px]"
                >
                  {i}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Battery */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-32 md:grid-cols-[1fr_340px] md:px-10">
        <div>
          <Eyebrow>Your battery</Eyebrow>
          <h2 className="mt-4 font-display text-[38px] leading-tight md:text-[48px]">Five abilities, tuned to you.</h2>
          <p className="mt-3 max-w-lg text-[15px] text-ink/55">
            We’ve preselected the tests that matter most for you. Add or remove any of them: the session adapts.
          </p>

          <div className="mt-10 space-y-4">
            {abilities.map((ab, i) => (
              <motion.div
                key={ab.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, ease, delay: i * 0.04 }}
                className="rounded-[22px] border border-ink/[0.09] p-7"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-[26px]">{ab.name}</h3>
                  <span className="text-[13px] text-ink/40">0{i + 1}</span>
                </div>
                <p className="mt-1 text-[14px] text-ink/50">{ab.tagline}</p>
                <div className="mt-5 grid gap-2">
                  {ab.tests.map((t) => {
                    const on = selectedTests.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        onClick={() => toggleTest(t.id)}
                        className={`flex items-center gap-4 rounded-[16px] border px-5 py-4 text-left transition-colors ${
                          on ? "border-ink/80" : "border-ink/[0.08] hover:border-ink/25"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                            on ? "border-garnet bg-garnet text-cream" : "border-ink/20"
                          }`}
                        >
                          {on && <Check />}
                        </span>
                        <span className="flex-1">
                          <span className="flex items-center gap-2 text-[15px] font-medium">
                            {t.name}
                            {recommended.includes(t.id) && (
                              <span className="rounded-full bg-ink/[0.05] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink/50">
                                For you
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[13px] text-ink/50">{t.description}</span>
                        </span>
                        <span className="text-[13px] tabular-nums text-ink/50">{t.minutes} min</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-14">
            <Eyebrow>Go further, at home</Eyebrow>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {addOns.map((a) => {
                const on = chosen.includes(a.id);
                return (
                  <button
                    key={a.id}
                    onClick={() => toggleAddOn(a.id)}
                    className={`rounded-[22px] border p-7 text-left transition-colors ${on ? "border-ink bg-ink text-cream" : "border-ink/[0.09] hover:border-ink/30"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-[6px] border ${on ? "border-garnet bg-garnet" : "border-ink/20"}`}>
                        {on && <Check />}
                      </span>
                      <span className="font-display text-[22px]">+ €{a.price}</span>
                    </div>
                    <h3 className="mt-8 font-display text-[24px]">{a.name}</h3>
                    <p className={`mt-2 text-[14px] leading-relaxed ${on ? "text-cream/60" : "text-ink/55"}`}>{a.description}</p>
                    <p className={`mt-4 text-[12px] ${on ? "text-cream/45" : "text-ink/40"}`}>+ {a.minutes} min of setup</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live summary */}
        <aside className="md:sticky md:top-28 md:self-start">
          <div className="rounded-[24px] bg-ink p-7 text-cream">
            <p className="text-[12px] uppercase tracking-[0.16em] text-cream/40">Your session</p>
            <motion.p key={minutes} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="mt-4 font-display text-[56px] leading-none">
              {formatMinutes(minutes)}
            </motion.p>
            <div className="mt-5 h-[3px] w-full rounded-full bg-cream/10">
              <motion.div className="h-full rounded-full bg-garnet" animate={{ width: `${barPct}%` }} transition={{ duration: 0.5, ease }} />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-cream/35">
              <span>20 min</span>
              <span>1 h 30</span>
            </div>

            <dl className="mt-7 space-y-3 text-[14px]">
              <div className="flex justify-between">
                <dt className="text-cream/55">{selectedTests.length} tests + welcome</dt>
                <dd>{included ? "Included" : `€${basePrice}`}</dd>
              </div>
              {addOns
                .filter((a) => chosen.includes(a.id))
                .map((a) => (
                  <div key={a.id} className="flex justify-between">
                    <dt className="text-cream/55">{a.name}</dt>
                    <dd>€{a.price}</dd>
                  </div>
                ))}
            </dl>
            <div className="mt-6 flex items-baseline justify-between border-t border-cream/15 pt-5">
              <span className="text-[14px] text-cream/55">Total</span>
              <motion.span key={price} initial={{ y: -4, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className="font-display text-[34px]">
                {included && price === 0 ? "Included" : `€${price}`}
              </motion.span>
            </div>

            <Button className="mt-7 w-full" disabled={!ok} onClick={() => router.push("/booking")}>
              Choose a time slot <Arrow />
            </Button>
            {!ok && <p className="mt-3 text-center text-[12px] text-cream/50">Select at least {minTotalMinutes} minutes of testing.</p>}
            <p className="mt-4 text-center text-[12px] text-cream/40">Live video session with Phineas, our AI guide.</p>
          </div>
        </aside>
      </section>
    </main>
  );
}
