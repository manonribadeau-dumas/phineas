"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import FlowHeader from "@/components/FlowHeader";
import { Arrow, Button, ButtonLink, Check, Eyebrow } from "@/components/ui";
import { detectRedFlags } from "@/lib/config/redflags";
import { questionPages } from "@/lib/config/questionnaire";
import { useStore } from "@/lib/store";

// Calm referral screen, shown when a medical signal is detected (or forced in the demo panel).
export default function Consult() {
  const router = useRouter();
  const answers = useStore((s) => s.answers);
  const setQIndex = useStore((s) => s.setQIndex);
  const flags = detectRedFlags(answers);
  const [sent, setSent] = useState(false);
  const firstHealthQ = questionPages(answers).findIndex((pg) => pg.block === "health");
  const crisis = flags.some((f) => f.crisis);

  return (
    <main className="min-h-screen">
      <FlowHeader step={3} within={1} />
      <section className="mx-auto max-w-2xl px-6 pb-24 pt-36">
        <Eyebrow>A pause, before we go further</Eyebrow>
        <h1 className="mt-5 font-display text-[44px] leading-[1.08] tracking-[-0.01em] md:text-[60px]">
          Let’s first hear from a professional.
        </h1>
        <p className="mt-6 text-[18px] font-light leading-relaxed text-ink/65">
          Some of your answers are worth discussing with a doctor. This doesn’t mean something is wrong. It means a short conversation with
          someone qualified is the right first step, before any cognitive testing.
        </p>

        {crisis && (
          <div className="mt-10 rounded-[22px] bg-garnet p-7 text-cream">
            <p className="font-display text-[24px]">You don’t have to go through this alone.</p>
            <p className="mt-2 text-[15px] leading-relaxed text-cream/85">
              If you are having thoughts of ending your life, call 3114 (France, free, 24/7), or your local emergency number. Someone will listen.
            </p>
          </div>
        )}

        <div className="mt-12 rounded-[22px] border border-ink/[0.09] p-7">
          <p className="text-[13px] uppercase tracking-[0.16em] text-ink/40">What we noticed</p>
          <ul className="mt-4 space-y-3">
            {(flags.length ? flags.map((f) => f.label) : ["A combination of answers we prefer a doctor to look at"]).map((l) => (
              <li key={l} className="flex items-start gap-3 text-[16px]">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-garnet" />
                {l}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-[22px] bg-ink p-7 text-cream">
            <h2 className="font-display text-[24px]">Talk to a GP or neurologist</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-cream/60">We prepare a one-page summary of your answers you can bring along.</p>
            <Button kind="light" className="mt-6" onClick={() => setSent(true)}>
              {sent ? (
                <>
                  <Check /> Summary ready
                </>
              ) : (
                <>
                  Get my summary <Arrow />
                </>
              )}
            </Button>
          </div>
          <div className="rounded-[22px] border border-ink/[0.09] p-7">
            <h2 className="font-display text-[24px]">Come back anytime</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink/55">
              Once you’ve been seen, your space is waiting. Your answers are saved and your path picks up where you left it.
            </p>
          </div>
        </div>

        <p className="mt-10 text-[13px] leading-relaxed text-ink/45">
          If a symptom appeared suddenly (weakness on one side, trouble speaking, sudden vision loss), call emergency services right away.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button
            kind="ghost"
            onClick={() => {
              setQIndex(Math.max(firstHealthQ, 0));
              router.push("/questionnaire");
            }}
          >
            Review my answers
          </Button>
          <ButtonLink href="/" kind="ghost">
            Back to home
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
