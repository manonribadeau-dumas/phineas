"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTrack } from "@/lib/trackStore";
import Logo, { LogoMark } from "@/components/Logo";
import Radar from "@/components/Radar";
import Brain3D from "@/components/Brain3D";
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
            <a href="#profile" className="hover:text-ink">Panorama</a>
            <a href="#strengths" className="hover:text-ink">Strengths and weaknesses</a>
            <a href="#path" className="hover:text-ink">Action plan</a>
            <Link href={member ? "/home" : "/space"} className="text-ink">{member ? "My app" : "My space"}</Link>
          </div>
        </div>
      </nav>

      {/* 1. Hero: panorama + rotating brain */}
      <section id="answer" className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-20 pt-12 md:grid-cols-[1.1fr_1fr] md:px-10">
        <div>
          <Eyebrow>Your results · {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</Eyebrow>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease }}
            className="mt-6 font-display text-[44px] leading-[1.04] tracking-[-0.015em] md:text-[64px]"
          >
            A panorama of your cognitive abilities.
          </motion.h1>
          <p className="mt-5 text-[18px] font-light leading-relaxed text-ink/60">Your strengths, your weaknesses, and your action plan.</p>
          <ol className="mt-8 flex flex-wrap gap-2 text-[13px]">
            {[
              ["#profile", "1. Panorama"],
              ["#strengths", "2. Strengths and weaknesses"],
              ["#path", "3. Action plan"],
            ].map(([h, l]) => (
              <li key={h}>
                <a href={h} className="block rounded-full border border-ink/15 px-4 py-2 hover:border-ink">
                  {l}
                </a>
              </li>
            ))}
          </ol>
          {goal && (
            <div className="mt-10 rounded-[20px] bg-ink/[0.04] p-6">
              <p className="text-[12px] uppercase tracking-[0.16em] text-ink/40">You asked</p>
              <p className="mt-2 font-display text-[19px] leading-snug text-ink/70">“{goal}”</p>
              <p className="mt-4 font-display text-[26px] leading-tight">{answer.headline}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/60">{answer.body[0]}</p>
            </div>
          )}
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease }}
          className="relative flex aspect-square flex-col overflow-hidden rounded-[28px] bg-ink p-6 text-cream"
        >
          <div className="flex items-center justify-between">
            <p className="text-[12px] uppercase tracking-[0.2em] text-cream/60">{profileHeadline}</p>
            <LogoMark variant="onBlack" size={26} />
          </div>
          <div className="relative flex-1">
            <Brain3D />
          </div>
          <p className="text-[12px] text-cream/40">Symbolic illustration. Your results are not linked to specific brain regions.</p>
        </motion.div>
      </section>

      {/* 2. Panorama of abilities */}
      <section id="profile" className="bg-ink text-cream">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-[1fr_1.15fr] md:px-10">
          <motion.div {...reveal}>
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-cream/40">1 · Panorama of your abilities</p>
            <h2 className="mt-5 font-display text-[42px] leading-[1.06] md:text-[56px]">{profileHeadline}</h2>
            <p className="mt-6 max-w-md text-[16px] font-light leading-relaxed text-cream/65">{profileText}</p>
            <div className="mt-10 flex justify-center rounded-[24px] bg-cream p-6">
              <Radar axes={abilities.map((a) => ({ label: shortName[a.id], value: profile[a.id].percentile }))} />
            </div>
          </motion.div>
          <motion.div {...reveal}>
            {[
              { label: "Where you’re at ease", list: abilities.filter((a) => profile[a.id].percentile >= 50) },
              { label: "Where there’s room to grow", list: abilities.filter((a) => profile[a.id].percentile < 50) },
            ].map((g) => (
              <div key={g.label} className="mb-12">
                <p className="border-b border-cream/10 pb-4 text-[12px] uppercase tracking-[0.2em] text-cream/50">{g.label}</p>
                {[...g.list]
                  .sort((x, y) => profile[y.id].percentile - profile[x.id].percentile)
                  .map((a) => {
                    const pc = profile[a.id].percentile;
                    return (
                      <div key={a.id} className="border-b border-cream/10 py-6">
                        <div className="flex items-start justify-between">
                          <h3 className="font-display text-[26px] leading-tight">{a.name}</h3>
                          <p className="font-display text-[34px] leading-none">
                            {pc}
                            <sup className="ml-0.5 text-[12px] text-cream/50">{ordinal(pc)}</sup>
                          </p>
                        </div>
                        <Segments value={pc} dark />
                        <p className="mt-3 text-[14px] text-cream/65">{profile[a.id].summary}</p>
                      </div>
                    );
                  })}
              </div>
            ))}
            <p className="text-[12px] text-cream/40">Percentiles compared with {referenceGroup}. 50 is the peer median.</p>
          </motion.div>
        </div>
      </section>

      {/* 3. Strengths and weaknesses: three each */}
      <section id="strengths" className="mx-auto max-w-6xl px-6 pt-24 md:px-10">
        <Eyebrow>2 · Strengths and weaknesses</Eyebrow>
        <h2 className="mt-4 max-w-3xl font-display text-[40px] leading-[1.08] md:text-[54px]">Three strengths, three things to work on.</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[
            { title: "Your strengths", list: strengths, good: true },
            { title: "Your weaknesses", list: watchPoints, good: false },
          ].map((col) => (
            <div key={col.title} className={`rounded-[28px] p-7 md:p-8 ${col.good ? "bg-ink text-cream" : "border-2 border-garnet/30 bg-garnet/[0.04]"}`}>
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-[18px] ${col.good ? "bg-cream text-ink" : "bg-garnet text-cream"}`}
                >
                  {col.good ? <Check /> : "↑"}
                </span>
                <h3 className="font-display text-[30px]">{col.title}</h3>
              </div>
              <ol className="mt-8 space-y-7">
                {col.list.map((pt, i) => (
                  <li key={pt.title} className="flex gap-4">
                    <span className={`font-display text-[28px] leading-none ${col.good ? "text-cream/30" : "text-garnet/40"}`}>{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-display text-[22px] leading-tight">{pt.title}</p>
                        <span className={`shrink-0 text-[13px] tabular-nums ${col.good ? "text-cream/60" : "text-garnet"}`}>
                          {pt.percentile}
                          {ordinal(pt.percentile)} percentile
                        </span>
                      </div>
                      <Segments value={pt.percentile} dark={col.good} small />
                      <p className={`mt-2 text-[14px] leading-relaxed ${col.good ? "text-cream/65" : "text-ink/65"}`}>{pt.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-ink/45">
          Nothing in your results suggests a decline. Your weaknesses react to your current load, and can be trained.
        </p>
      </section>

      <section id="work-on" className="mx-auto max-w-6xl px-6 py-16 md:px-10">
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
      {/* 5. Action plan */}
      <section id="path" className="mx-auto max-w-6xl px-6 pb-28 md:px-10">
        <Eyebrow>3 · Your action plan</Eyebrow>
        <h2 className="mt-4 max-w-3xl font-display text-[40px] leading-[1.08] md:text-[54px]">Six weeks, one lever at a time.</h2>
        <p className="mt-4 max-w-xl text-[15px] text-ink/55">Each step targets one of your weaknesses. You do two simple things, we track the effect.</p>
        <ol className="relative mt-14 grid gap-5 md:grid-cols-4">
          <span className="absolute left-0 right-0 top-[19px] hidden h-px bg-ink/15 md:block" />
          {tailoredPath.map((st, i) => (
            <motion.li key={st.title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }} className="relative">
              <span
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full font-display text-[18px] ${
                  i === 0 ? "bg-garnet text-cream" : "border border-ink/20 bg-cream"
                }`}
              >
                {i + 1}
              </span>
              <p className="mt-5 text-[12px] uppercase tracking-[0.16em] text-garnet">{st.when}</p>
              <h3 className="mt-2 font-display text-[26px] leading-tight">{st.title}</h3>
              <p className="mt-3 inline-block rounded-full bg-ink/[0.06] px-3 py-1 text-[12px] text-ink/70">Targets: {st.target}</p>
              <ul className="mt-4 space-y-2">
                {st.actions.map((ac) => (
                  <li key={ac} className="flex items-start gap-2 text-[14px] leading-snug">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ink text-cream">
                      <Check />
                    </span>
                    {ac}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[12px] leading-snug text-ink/45">Tracked with: {st.tracked}</p>
            </motion.li>
          ))}
        </ol>

        <div className="mt-20 rounded-[28px] border border-ink/[0.09] p-8">
          <h3 className="font-display text-[28px]">And every day, six small habits.</h3>
          <ul className="mt-6 grid gap-x-10 gap-y-5 md:grid-cols-2">
            {recommendations.map((r) => (
              <li key={r.title} className="flex gap-4">
                <span className="w-28 shrink-0 pt-1 text-[11px] uppercase tracking-[0.14em] text-garnet">{r.when}</span>
                <div>
                  <p className="text-[16px] font-medium">{r.title}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-ink/60">{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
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

function ordinal(n: number) {
  const t = n % 100;
  if (t >= 11 && t <= 13) return "th";
  return ["th", "st", "nd", "rd"][n % 10] ?? "th";
}

// Ten segments, filled up to the percentile.
function Segments({ value, dark = false, small = false }: { value: number; dark?: boolean; small?: boolean }) {
  const on = Math.round(value / 10);
  return (
    <div className={`flex gap-1 ${small ? "mt-3" : "mt-4"}`}>
      {Array.from({ length: 10 }, (_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0.2 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.05 }}
          className={`${small ? "h-[4px]" : "h-[5px]"} flex-1 rounded-full ${
            i < on ? (dark ? "bg-cream" : "bg-garnet") : dark ? "bg-cream/15" : "bg-ink/10"
          }`}
        />
      ))}
    </div>
  );
}
