"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/Logo";
import { ButtonLink } from "@/components/ui";
import { allTests } from "@/lib/config/battery";
import { brand } from "@/lib/config/mockdata";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

// Demo: after the session, a short "analysing" screen, then straight to the results.
// Members re-testing keep the old screen (their update lands in the app).
const steps = ["Session complete", "Scoring your tests against your peers", "Reading them in your context", "Building your tailored path"];
const STEP_MS = 1300;

export default function Done() {
  const router = useRouter();
  const selected = useStore((s) => s.selectedTests);
  const setSessionDone = useStore((s) => s.setSessionDone);
  const setResultsReady = useStore((s) => s.setResultsReady);
  const { member, retest, setRetest } = useTrack();
  const [step, setStep] = useState(0);

  useEffect(() => {
    setSessionDone(true);
    if (member && (retest === "booked" || retest === "planning")) setRetest("analysis");
  }, [setSessionDone, member, retest, setRetest]);

  useEffect(() => {
    if (member) return;
    if (step < steps.length) {
      const t = setTimeout(() => setStep((s) => s + 1), STEP_MS);
      return () => clearTimeout(t);
    }
    setResultsReady(true);
    router.replace("/results");
  }, [member, step, router, setResultsReady]);

  const n = allTests.filter((t) => selected.includes(t.id)).length;

  if (!member)
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-cream">
        <LogoMark variant="onBlack" size={72} />
        <h1 className="mt-10 font-display text-[40px] leading-tight md:text-[60px]">Analysing your results…</h1>
        <ul className="mt-10 space-y-3 text-left">
          {steps.map((label, i) => (
            <motion.li
              key={label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: i <= step ? 1 : 0.25, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex items-center gap-3 text-[16px]"
            >
              <span className={`h-2 w-2 rounded-full ${i < step ? "bg-cream" : i === step ? "animate-pulse bg-garnet" : "bg-cream/20"}`} />
              {i === 0 ? `${label} · ${n || "All"} tests` : label}
            </motion.li>
          ))}
        </ul>
        <div className="mt-10 h-[3px] w-64 overflow-hidden rounded-full bg-cream/10">
          <motion.div
            className="h-full bg-garnet"
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: (steps.length * STEP_MS) / 1000, ease: "linear" }}
          />
        </div>
      </main>
    );

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-cream">
      <LogoMark variant="onBlack" size={84} />
      <h1 className="mt-10 font-display text-[52px] leading-tight md:text-[80px]">Session complete.</h1>
      <p className="mt-5 max-w-lg text-[18px] font-light leading-relaxed text-cream/80">
        {n || "All"} tests done. Your updated profile will appear in your app within 48 hours, next to your first one.
      </p>
      <p className="mt-14 font-display text-[22px] italic text-cream/70">{brand.baseline}</p>
      <ButtonLink href="/profile" kind="light" className="mt-10">
        Back to Phineas
      </ButtonLink>
    </main>
  );
}
