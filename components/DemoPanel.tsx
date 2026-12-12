"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";
import { demoAnswers, demoGoal } from "@/lib/config/mockdata";
import { questionPages } from "@/lib/config/questionnaire";
import type { ForcedOutcome } from "@/lib/types";

const jumps: [string, string][] = [
  ["Landing", "/"],
  ["Sign in", "/auth"],
  ["Welcome", "/welcome"],
  ["Questionnaire", "/questionnaire"],
  ["Analysis", "/analysis"],
  ["Referral", "/consult"],
  ["Battery", "/battery"],
  ["Booking", "/booking"],
  ["Session", "/session"],
  ["Done", "/done"],
  ["My space", "/space"],
  ["Results", "/results"],
  ["App onboarding", "/onboarding"],
  ["App home", "/home"],
  ["Journal", "/journal"],
  ["Train", "/train"],
  ["Profile", "/profile"],
];

// Presenter-only panel: force the medical outcome, autofill, jump between screens.
export default function DemoPanel() {
  const router = useRouter();
  const s = useStore();
  const resetTrack = useTrack((t) => t.resetTrack);
  const [video, setVideo] = useState(false);

  const fill = () => {
    if (!s.goal) s.setGoal(demoGoal);
    if (!s.user) s.signIn({ email: "alex.martin@example.com", provider: "email" });
    s.setAnswers(demoAnswers);
    s.setQIndex(questionPages(demoAnswers).length - 1);
  };

  const opts: [ForcedOutcome, string][] = [
    ["auto", "Auto"],
    ["clear", "Clear"],
    ["referral", "Referral"],
  ];

  return (
    <div className="fixed bottom-24 right-5 z-50 md:bottom-5 flex flex-col items-end font-sans">
      {video && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/90 p-4 md:p-10" onClick={() => setVideo(false)}>
          <div className="relative w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <video src="/demo/thomas.mp4" autoPlay controls playsInline className="w-full rounded-[16px] shadow-2xl" />
            <button
              onClick={() => setVideo(false)}
              className="absolute -top-10 right-0 text-[13px] text-cream/70 hover:text-cream"
            >
              Close ✕
            </button>
          </div>
        </div>
      )}
      <AnimatePresence>
        {s.demoOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[280px] rounded-[20px] bg-ink p-5 text-cream"
          >
            <p className="text-[11px] uppercase tracking-[0.18em] text-cream/45">Demo controls</p>

            <button
              onClick={() => setVideo(true)}
              className="mt-4 w-full rounded-full bg-cream py-2.5 text-[13px] font-medium text-ink hover:bg-white"
            >
              ▶ Demo Thomas (video)
            </button>

            <p className="mt-4 text-[13px] text-cream/70">Medical screening outcome</p>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-full bg-cream/10 p-1">
              {opts.map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => s.setForcedOutcome(v)}
                  className={`rounded-full px-2 py-1.5 text-[11px] transition-colors ${
                    s.forcedOutcome === v ? (v === "referral" ? "bg-garnet text-cream" : "bg-cream text-ink") : "text-cream/70 hover:text-cream"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                fill();
                router.push("/analysis");
              }}
              className="mt-4 w-full rounded-full bg-cream/10 py-2 text-[13px] hover:bg-cream/15"
            >
              Autofill questionnaire → analysis
            </button>

            <button
              onClick={() => {
                if (Object.keys(s.answers).length === 0) fill();
                if (!s.slot) s.setSlot({ day: "Tue", date: "15 Dec", time: "09:30" });
                s.setSessionDone(true);
                s.setResultsReady(true);
                router.push("/space");
              }}
              className="mt-2 w-full rounded-full bg-garnet py-2 text-[13px] hover:bg-garnet-dark"
            >
              Results ready (skip 48 h)
            </button>

            <p className="mt-4 text-[13px] text-cream/70">Jump to</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {jumps.map(([l, h]) => (
                <button
                  key={h}
                  onClick={() => {
                    if (h !== "/" && h !== "/auth") fill();
                    router.push(h);
                  }}
                  className="rounded-full border border-cream/15 px-2.5 py-1 text-[11px] text-cream/80 hover:border-cream/40"
                >
                  {l}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                s.reset();
                resetTrack();
                s.setDemoOpen(true);
                router.push("/");
              }}
              className="mt-4 text-[12px] text-cream/50 underline-offset-4 hover:text-cream hover:underline"
            >
              Reset demo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => s.setDemoOpen(!s.demoOpen)}
        className="rounded-full border border-ink/10 bg-cream/90 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink/50 backdrop-blur hover:text-ink"
      >
        {s.demoOpen ? "Close" : "Demo"}
      </button>
    </div>
  );
}
