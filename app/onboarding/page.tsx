"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Integrations from "@/components/Integrations";
import Logo, { LogoMark } from "@/components/Logo";
import { Arrow, Button, Eyebrow } from "@/components/ui";
import { integrations } from "@/lib/config/tracking";
import { useTrack } from "@/lib/trackStore";

const ease = [0.22, 1, 0.36, 1] as const;

const steps = [
  {
    eyebrow: "Welcome to Phineas",
    title: "From a snapshot to a trajectory.",
    text: "Your daily companion, built on your cognitive profile. Three small actions a day, a journal that fills itself, and training that targets what matters for you.",
  },
  {
    eyebrow: "Step 1 of 2 · Your agenda",
    title: "Connect your calendar.",
    text: "We look at your meeting load, never the content, to place your actions where they fit and read your energy in context.",
    kind: "calendar" as const,
  },
  {
    eyebrow: "Step 2 of 2 · Your devices",
    title: "Bring in your wearables.",
    text: "Sleep, recovery and activity, read alongside your cognition. Connect what you have; you can add more later.",
    kind: "wearable" as const,
  },
];

export default function Onboarding() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const { connected, finishOnboarding, join } = useTrack();
  const step = steps[i];
  const items = step.kind ? integrations.filter((x) => x.kind === step.kind || (step.kind === "wearable" && x.kind === "context")) : [];
  const anyConnected = items.some((x) => connected[x.id]);

  const next = () => {
    if (i < steps.length - 1) return setI(i + 1);
    join();
    finishOnboarding();
    router.push("/home");
  };

  return (
    <main className="min-h-screen">
      <div className="h-[2px] w-full bg-ink/[0.06]">
        <motion.div className="h-full bg-garnet" animate={{ width: `${((i + 1) / steps.length) * 100}%` }} transition={{ duration: 0.6, ease }} />
      </div>
      <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-5">
        <Logo />
        <span className="text-[12px] text-ink/45">{i + 1} / {steps.length}</span>
      </div>

      <section className="mx-auto max-w-2xl px-6 pb-24 pt-10">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, ease }}>
            {i === 0 && <LogoMark variant="onGarnet" size={64} className="mb-10" />}
            <Eyebrow>{step.eyebrow}</Eyebrow>
            <h1 className="mt-5 font-display text-[44px] leading-[1.05] tracking-[-0.01em] md:text-[60px]">{step.title}</h1>
            <p className="mt-5 text-[17px] font-light leading-relaxed text-ink/60">{step.text}</p>

            {step.kind && (
              <div className="mt-10">
                <Integrations items={items} />
                <p className="mt-4 flex items-center gap-2 text-[12px] text-ink/45">
                  <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="4.5" y="9" width="11" height="8" rx="2" />
                    <path d="M7 9V6.5a3 3 0 016 0V9" />
                  </svg>
                  Read-only, encrypted, and you can disconnect anytime from your profile.
                </p>
              </div>
            )}

            {i === 0 && (
              <ul className="mt-10 space-y-4">
                {["3 actions a day, picked for your profile", "A journal you can simply talk to", "Mini-games that train your weak spots", "Your curves over weeks and months"].map((x, n) => (
                  <li key={x} className="flex items-center gap-4 text-[16px]">
                    <span className="font-display text-[15px] text-garnet">0{n + 1}</span>
                    {x}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-12 flex items-center gap-5">
              <Button onClick={next} className="h-14 px-8 text-[16px]">
                {i === 0 ? "Set up my space" : i === steps.length - 1 ? "Enter Phineas" : "Continue"} <Arrow />
              </Button>
              {step.kind && !anyConnected && (
                <button onClick={next} className="text-[14px] text-ink/50 hover:text-ink">
                  Skip for now
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>
    </main>
  );
}
