"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTrack } from "@/lib/trackStore";
import Logo, { LogoMark } from "@/components/Logo";
import Radar from "@/components/Radar";
import { Arrow, Button, Check, Eyebrow } from "@/components/ui";
import { abilities, recommendTests } from "@/lib/config/battery";
import {
  answerFor,
  contextFactors,
  membership,
  profile,
  profileHeadline,
  profileText,
  recommendations,
  referenceGroup,
  strengths,
  tailoredPath,
  testResults,
  watchPoints,
} from "@/lib/config/results";
import { brand } from "@/lib/config/mockdata";
import { useStore } from "@/lib/store";

const ease = [0.22, 1, 0.36, 1] as const;
const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, ease },
};

export default function Results() {
  const { goal, selectedTests, answers } = useStore();
  const router = useRouter();
  const { member, onboarded, join } = useTrack();
  const answer = answerFor(goal);
  const tested = selectedTests.length ? selectedTests : recommendTests(answers);
  const shortName: Record<string, string> = {
    attention: "Attention",
    working_memory: "Memory",
    flexibility: "Flexibility",
    inhibition: "Inhibition",
    speed: "Speed",
  };

  return (
    <main className="min-h-screen">
      <nav className="sticky top-0 z-30 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 md:px-10">
          <Link href="/">
            <Logo />
          </Link>
          <div className="hidden items-center gap-6 text-[13px] text-ink/50 md:flex">
            <a href="#answer" className="hover:text-ink">Your answer</a>
            <a href="#profile" className="hover:text-ink">By ability</a>
            <a href="#strengths" className="hover:text-ink">Strengths</a>
            <a href="#work-on" className="hover:text-ink">To work on</a>
            <a href="#path" className="hover:text-ink">Your path</a>
            <Link href={member ? "/home" : "/space"} className="text-ink">{member ? "My app" : "My space"}</Link>
          </div>
        </div>
      </nav>

      {/* 1. Answer to your question */}
      <section id="answer" className="mx-auto max-w-6xl px-6 pb-24 pt-16 md:px-10">
        <Eyebrow>Your results · {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</Eyebrow>
        {goal && (
          <p className="mt-8 max-w-3xl font-display text-[22px] leading-snug text-ink/45">
            You asked: “{goal}”
          </p>
        )}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease }}
          className="mt-4 max-w-4xl font-display text-[46px] leading-[1.04] tracking-[-0.015em] md:text-[76px]"
        >
          {answer.headline}
        </motion.h1>
        <div className="mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          {answer.body.map((p) => (
            <p key={p} className="text-[17px] font-light leading-relaxed text-ink/70">
              {p}
            </p>
          ))}
        </div>
      </section>

      {/* 2. Cognitive profile */}
      <section id="profile" className="bg-ink text-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-24 md:grid-cols-[1fr_1.1fr] md:px-10">
          <motion.div {...reveal}>
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-cream/40">By ability</p>
            <h2 className="mt-5 font-display text-[44px] leading-[1.06] md:text-[60px]">{profileHeadline}</h2>
            <p className="mt-6 max-w-md text-[16px] font-light leading-relaxed text-cream/65">{profileText}</p>
            <ul className="mt-10 space-y-4">
              {abilities.map((a) => {
                const p = profile[a.id];
                return (
                  <li key={a.id}>
                    <div className="flex items-baseline justify-between text-[14px]">
                      <span>{a.name}</span>
                      <span className="tabular-nums text-cream/50">{p.percentile}th percentile</span>
                    </div>
                    <div className="relative mt-2 h-[3px] rounded-full bg-cream/10">
                      <motion.div
                        className={`h-full rounded-full ${p.percentile >= 50 ? "bg-cream" : "bg-garnet"}`}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${p.percentile}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease }}
                      />
                      <span className="absolute left-1/2 top-[-4px] h-[11px] w-px bg-cream/40" />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-[12px] text-cream/35">Line = peer median. Compared with {referenceGroup}.</p>
          </motion.div>
          <motion.div {...reveal} className="flex justify-center rounded-[24px] bg-cream p-6 md:p-10">
            <Radar axes={abilities.map((a) => ({ label: shortName[a.id], value: profile[a.id].percentile }))} />
          </motion.div>
        </div>
      </section>

      {/* 3. Your strengths */}
      <section id="strengths" className="mx-auto max-w-6xl px-6 pt-24 md:px-10">
        <Eyebrow>Your strengths</Eyebrow>
        <h2 className="mt-4 max-w-3xl font-display text-[40px] leading-[1.08] md:text-[54px]">What already works for you.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {strengths.map((st) => (
            <motion.div key={st.title} {...reveal} className="rounded-[24px] bg-ink p-8 text-cream">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream text-ink">
                <Check />
              </span>
              <h3 className="mt-6 font-display text-[30px]">{st.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-cream/65">{st.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. What we can work on */}
      <section id="work-on" className="mx-auto max-w-6xl px-6 py-24 md:px-10">
        <Eyebrow>What we can work on</Eyebrow>
        <h2 className="mt-4 max-w-3xl font-display text-[40px] leading-[1.08] md:text-[54px]">Where you have the most to gain.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {watchPoints.map((w) => (
            <motion.div key={w.title} {...reveal} className="rounded-[24px] border border-ink/[0.09] p-8">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-garnet">
                <span className="h-2 w-2 rounded-full bg-garnet" />
              </span>
              <h3 className="mt-6 font-display text-[30px]">{w.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/60">{w.text}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-ink/45">
          Nothing in your results suggests a decline. What we see reacts to your current load, and can be trained.
        </p>

        {/* Per-test detail, folded */}
        <details className="group mt-12 rounded-[24px] border border-ink/[0.09] p-6">
          <summary className="flex cursor-pointer list-none items-center justify-between font-display text-[22px]">
            Each test, against the norm and your context
            <span className="text-[14px] text-ink/40 group-open:hidden">Show</span>
            <span className="hidden text-[14px] text-ink/40 group-open:inline">Hide</span>
          </summary>
          <p className="mt-4 max-w-xl text-[15px] text-ink/55">Norms: {referenceGroup}. The marked band is the typical range for your peers.</p>

        <div className="mt-10 grid gap-3 rounded-[24px] border border-ink/[0.09] p-6 md:grid-cols-4">
          {contextFactors.map((f) => (
            <div key={f.label} className="p-2">
              <p className="text-[12px] uppercase tracking-[0.14em] text-ink/40">{f.label}</p>
              <p className="mt-1 font-display text-[24px]">{f.value}</p>
              <p className="mt-1 text-[13px] leading-snug text-ink/55">{f.effect}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 space-y-10">
          {abilities.map((a) => {
            const tests = a.tests.filter((t) => tested.includes(t.id) && testResults[t.id]);
            if (!tests.length) return null;
            return (
              <motion.div key={a.id} {...reveal}>
                <div className="flex items-baseline justify-between border-b border-ink/[0.09] pb-3">
                  <h3 className="font-display text-[28px]">{a.name}</h3>
                  <span className="text-[13px] text-ink/45">{profile[a.id].summary}</span>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {tests.map((t) => {
                    const r = testResults[t.id];
                    const low = r.percentile < 40;
                    return (
                      <div key={t.id} className="rounded-[20px] border border-ink/[0.09] p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[15px] font-medium">{t.name}</p>
                            <p className="text-[13px] text-ink/45">{r.metric}</p>
                          </div>
                          <div className="text-right">
                            <p className={`font-display text-[30px] leading-none ${low ? "text-garnet" : ""}`}>{r.you}</p>
                            <p className="mt-1 text-[12px] text-ink/40">norm {r.norm}</p>
                          </div>
                        </div>
                        <div className="relative mt-6 h-[6px] rounded-full bg-ink/[0.06]">
                          <span className="absolute inset-y-0 left-[25%] right-[25%] rounded-full bg-ink/[0.10]" />
                          <motion.span
                            className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cream ${low ? "bg-garnet" : "bg-ink"}`}
                            initial={{ left: "50%" }}
                            whileInView={{ left: `${r.percentile}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, ease }}
                          />
                        </div>
                        <div className="mt-2 flex justify-between text-[11px] text-ink/35">
                          <span>Below peers</span>
                          <span>{r.percentile}th percentile</span>
                          <span>Above peers</span>
                        </div>
                        <p className="mt-4 text-[14px] leading-relaxed text-ink/65">{r.context}</p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
        </details>

      </section>
      {/* 5. Your tailored path */}
      <section id="path" className="mx-auto max-w-6xl px-6 pb-28 md:px-10">
        <Eyebrow>Your tailored path</Eyebrow>
        <h2 className="mt-4 max-w-3xl font-display text-[40px] leading-[1.08] md:text-[54px]">The next six weeks, built for you.</h2>
        <ol className="mt-12 grid gap-4 md:grid-cols-4">
          {tailoredPath.map((st, i) => (
            <motion.li
              key={st.title}
              {...reveal}
              transition={{ ...reveal.transition, delay: i * 0.06 }}
              className={`flex flex-col rounded-[22px] p-7 ${i === 0 ? "bg-garnet text-cream" : "border border-ink/[0.09]"}`}
            >
              <span className={`text-[12px] uppercase tracking-[0.16em] ${i === 0 ? "text-cream/70" : "text-garnet"}`}>{st.when}</span>
              <h3 className="mt-6 font-display text-[24px] leading-tight">{st.title}</h3>
              <p className={`mt-3 text-[14px] leading-relaxed ${i === 0 ? "text-cream/80" : "text-ink/60"}`}>{st.text}</p>
            </motion.li>
          ))}
        </ol>
        <h3 className="mt-16 font-display text-[28px]">And every day, six small changes in order of impact.</h3>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {recommendations.map((r, i) => (
            <motion.div
              key={r.title}
              {...reveal}
              transition={{ ...reveal.transition, delay: (i % 3) * 0.06 }}
              className="flex flex-col rounded-[22px] border border-ink/[0.09] p-7"
            >
              <span className="text-[12px] uppercase tracking-[0.16em] text-garnet">{r.when}</span>
              <h3 className="mt-6 font-display text-[24px] leading-tight">{r.title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-ink/60">{r.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. Membership nudge */}
      <section className="bg-ink text-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-24 md:grid-cols-[1.2fr_1fr] md:px-10">
          <motion.div {...reveal}>
            <LogoMark variant="onBlack" size={56} />
            <p className="mt-8 text-[12px] font-medium uppercase tracking-[0.18em] text-cream/40">{membership.name}</p>
            <h2 className="mt-4 font-display text-[44px] leading-[1.06] md:text-[60px]">{membership.pitch}</h2>
            <p className="mt-5 max-w-md text-[16px] font-light leading-relaxed text-cream/60">
              {membership.science}
            </p>
          </motion.div>
          <motion.div {...reveal} className="rounded-[24px] bg-cream p-8 text-ink">
            <span className="inline-block rounded-full bg-garnet px-4 py-1.5 text-[12px] font-medium text-cream">{membership.offer}</span>
            <p className="mt-5 flex items-baseline gap-1">
              <span className="font-display text-[56px] leading-none">€{membership.price}</span>
              <span className="text-[14px] text-ink/50">/ {membership.period}, after your free month</span>
            </p>
            <ul className="mt-7 space-y-3">
              {membership.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-[15px]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-garnet text-cream">
                    <Check />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <Button
              className="mt-8 w-full"
              onClick={() => {
                join();
                router.push(onboarded ? "/home" : "/onboarding");
              }}
            >
              {member ? "Open my Phineas app" : membership.cta} <Arrow />
            </Button>
            <p className="mt-3 text-center text-[12px] text-ink/45">Cancel anytime. Your data stays yours.</p>
          </motion.div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 py-14 text-center">
        <p className="font-display text-[20px] italic text-ink/70">{brand.baseline}</p>
        <p className="max-w-lg text-[12px] text-ink/40">Phineas is a prevention tool, not a medical device. These results are not a diagnosis.</p>
      </footer>
    </main>
  );
}
