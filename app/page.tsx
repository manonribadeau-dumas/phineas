"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import Logo, { LogoMark } from "@/components/Logo";
import { Arrow, Eyebrow } from "@/components/ui";
import { brand, landing } from "@/lib/config/mockdata";
import { useStore } from "@/lib/store";
import { resumeTarget } from "@/lib/progress";
import { useTrack } from "@/lib/trackStore";

const ease = [0.22, 1, 0.36, 1] as const;

// Demo (hackathon): opening the landing page restarts the whole journey from scratch
// (questionnaire, tests, results). Set to false to keep progress between visits.
const FRESH_START = true;

export default function Landing() {
  const router = useRouter();
  const goal = useStore((s) => s.goal);
  const setGoal = useStore((s) => s.setGoal);
  const onboarded = useTrack((t) => t.onboarded);
  const user = useStore((s) => s.user);
  const resume = resumeTarget({ ...useStore(), onboarded });
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!FRESH_START) return;
    useStore.getState().reset();
    useTrack.getState().resetTrack();
  }, []);

  const submit = () => {
    if (!goal.trim()) {
      ref.current?.focus();
      return;
    }
    router.push("/welcome");
  };

  return (
    <main>
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-10">
        <Logo />
        <div className="flex items-center gap-8 text-[14px] text-ink/60">
          <a href="#how" className="hidden hover:text-ink md:inline">
            How it works
          </a>
          <a href="#trust" className="hidden hover:text-ink md:inline">
            Privacy
          </a>
          <Link href={user && resume ? resume.href : "/auth"} className="text-ink hover:text-garnet">
            Sign in
          </Link>
        </div>
      </nav>

      {/* Members go through Sign in; the banner is for a check-up still in progress. */}
      {resume && !onboarded && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-6xl px-6 md:px-10">
          <Link
            href={resume.href}
            className="flex items-center justify-between gap-4 rounded-[20px] bg-ink px-6 py-4 text-cream transition-colors hover:bg-ink/90"
          >
            <span className="flex items-center gap-3 text-[14px]">
              <LogoMark variant="onBlack" size={28} />
              Welcome back. Your progress is saved.
            </span>
            <span className="flex items-center gap-2 text-[14px] font-medium">
              {resume.label} <Arrow />
            </span>
          </Link>
        </motion.div>
      )}

      {/* Hero */}
      <section className="mx-auto flex max-w-4xl flex-col items-center px-6 pb-28 pt-16 text-center md:pt-24">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease }}>
          <LogoMark size={56} />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.1 }}
          className="mt-10 whitespace-pre-line font-display text-[52px] leading-[1.02] tracking-[-0.02em] md:text-[88px]"
        >
          {landing.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.2 }}
          className="mt-6 max-w-xl text-[17px] font-light leading-relaxed text-ink/60"
        >
          {landing.subtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.3 }}
          className="mt-12 w-full"
        >
          <div className="group relative w-full rounded-[24px] border border-ink/10 bg-white/70 p-2 text-left transition-colors focus-within:border-ink/30">
            <textarea
              ref={ref}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey || !e.shiftKey)) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={3}
              placeholder={landing.placeholder}
              className="block min-h-[120px] w-full resize-none bg-transparent px-5 pb-14 pt-4 text-[19px] font-light leading-relaxed placeholder:text-ink/35"
            />
            <button
              onClick={submit}
              aria-label="Continue"
              className={`absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ${
                goal.trim() ? "bg-garnet text-cream hover:bg-garnet-dark" : "bg-ink/[0.07] text-ink/35"
              }`}
            >
              <Arrow />
            </button>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {landing.examples.map((ex) => (
              <button
                key={ex}
                onClick={() => {
                  setGoal(ex);
                  ref.current?.focus();
                }}
                className="rounded-full border border-ink/10 px-4 py-2 text-[13px] text-ink/65 transition-colors hover:border-ink/30 hover:text-ink"
              >
                {ex}
              </button>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-6 pb-32 md:px-10">
        <Eyebrow>How it works</Eyebrow>
        <h2 className="mt-4 max-w-2xl font-display text-[40px] leading-[1.08] tracking-[-0.01em] md:text-[56px]">
          Four steps. About two hours of your time, in total.
        </h2>
        <div className="mt-16 grid gap-4 md:grid-cols-4">
          {landing.steps.map((st, i) => (
            <motion.div
              key={st.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease, delay: i * 0.08 }}
              className="rounded-[22px] border border-ink/[0.09] p-7"
            >
              <span className="font-display text-[15px] text-garnet">0{i + 1}</span>
              <h3 className="mt-10 font-display text-[26px] leading-tight">{st.title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-ink/55">{st.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trust, black section */}
      <section id="trust" className="bg-ink text-cream">
        <div className="mx-auto max-w-6xl px-6 py-28 md:px-10">
          <div className="flex items-start justify-between gap-10">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-cream/40">Trust</p>
              <h2 className="mt-4 max-w-2xl font-display text-[40px] leading-[1.08] md:text-[56px]">Your mind is yours. So is your data.</h2>
            </div>
            <LogoMark variant="onBlack" size={64} className="hidden shrink-0 md:block" />
          </div>
          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {landing.trust.map((t) => (
              <div key={t.title} className="border-t border-cream/15 pt-6">
                <h3 className="font-display text-[24px]">{t.title}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-cream/55">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 py-16 text-center md:px-10">
        <LogoMark size={28} />
        <p className="font-display text-[20px] italic text-ink/70">{brand.baseline}</p>
        <p className="text-[12px] text-ink/40">© {new Date().getFullYear()} Phineas. Not a medical device.</p>
      </footer>
    </main>
  );
}
