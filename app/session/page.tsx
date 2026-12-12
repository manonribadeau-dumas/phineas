"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import AgentAvatar from "@/components/AgentAvatar";
import EnvCheck from "@/components/EnvCheck";
import { REAL_TESTS } from "@/components/tests/RealTests";
import FlowHeader from "@/components/FlowHeader";
import { Arrow, Button, Check } from "@/components/ui";
import { allTests, recommendTests, type CognitiveTest } from "@/lib/config/battery";
import { agent } from "@/lib/config/persona";
import { useStore } from "@/lib/store";

type Phase = { kind: "check" } | { kind: "intro"; line: number } | { kind: "test"; index: number; stage: "brief" | "running" | "done" } | { kind: "end"; line: number };

export default function Session() {
  const router = useRouter();
  const { selectedTests, answers } = useStore();
  const tests = useMemo<CognitiveTest[]>(() => {
    const ids = selectedTests.length ? selectedTests : recommendTests(answers);
    return allTests.filter((t) => ids.includes(t.id));
  }, [selectedTests, answers]);

  const [phase, setPhase] = useState<Phase>({ kind: "check" });
  const [muted, setMuted] = useState(false);

  const line =
    phase.kind === "check"
      ? ""
      : phase.kind === "intro"
      ? agent.greeting[phase.line]
      : phase.kind === "end"
        ? agent.closing[phase.line]
        : phase.stage === "brief"
          ? tests[phase.index].agentIntro
          : phase.stage === "done"
            ? agent.betweenTests[phase.index % agent.betweenTests.length]
            : "";

  // Whole line shown at once; the avatar "speaks" for a moment.
  const [speaking, skipSpeaking] = useSpeaking(line);

  // Click anywhere on the call (outside a running test) to move to the next line.
  const next = () => {
    if (phase.kind === "intro")
      return phase.line < agent.greeting.length - 1 ? setPhase({ kind: "intro", line: phase.line + 1 }) : setPhase({ kind: "test", index: 0, stage: "brief" });
    if (phase.kind === "test" && phase.stage === "brief") return setPhase({ kind: "test", index: phase.index, stage: "running" });
    if (phase.kind === "test" && phase.stage === "done")
      return setPhase(phase.index + 1 < tests.length ? { kind: "test", index: phase.index + 1, stage: "brief" } : { kind: "end", line: 0 });
    if (phase.kind === "end") {
      if (phase.line < agent.closing.length - 1) return setPhase({ kind: "end", line: phase.line + 1 });
      skipSpeaking();
      router.push("/done");
    }
  };
  const clickable = phase.kind === "intro" || phase.kind === "end" || (phase.kind === "test" && phase.stage !== "running");

  // Auto-advance through scripted lines.
  useEffect(() => {
    if (speaking) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    if (phase.kind === "intro" && phase.line < agent.greeting.length - 1) t = setTimeout(() => setPhase({ kind: "intro", line: phase.line + 1 }), 3200);
    if (phase.kind === "end" && phase.line < agent.closing.length - 1) t = setTimeout(() => setPhase({ kind: "end", line: phase.line + 1 }), 3200);
    if (phase.kind === "test" && phase.stage === "done")
      t = setTimeout(
        () => setPhase(phase.index + 1 < tests.length ? { kind: "test", index: phase.index + 1, stage: "brief" } : { kind: "end", line: 0 }),
        3000,
      );
    return () => clearTimeout(t);
  }, [speaking, phase, tests.length]);

  const doneCount = phase.kind === "end" ? tests.length : phase.kind === "test" ? phase.index + (phase.stage === "done" ? 1 : 0) : 0;
  const currentIdx = phase.kind === "test" ? phase.index : -1;

  return (
    <main className="min-h-screen bg-ink text-cream">
      <FlowHeader step={5} within={tests.length ? doneCount / tests.length : 0} dark />

      <div className="mx-auto grid min-h-screen max-w-[1400px] gap-5 px-5 pb-6 pt-24 lg:grid-cols-[1fr_300px]">
        {/* Call area */}
        <section
          onClick={(e) => {
            if (!clickable || (e.target as HTMLElement).closest("button")) return;
            next();
          }}
          className={`relative flex min-h-[600px] flex-col overflow-hidden rounded-[24px] border border-cream/10 bg-[#161616] ${clickable ? "cursor-pointer" : ""}`}
        >
          <div className="absolute left-5 right-5 top-5 z-10 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 rounded-full bg-ink/70 px-3.5 py-1.5 text-[12px] backdrop-blur">
              <motion.span className="h-2 w-2 rounded-full bg-garnet" animate={{ opacity: [1, 0.25, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} />
              Session recorded
            </span>
            {phase.kind !== "check" && (
              <span className="flex items-center gap-2 rounded-full border border-cream/10 bg-ink/70 px-3.5 py-1.5 text-[12px] text-cream/70 backdrop-blur">
                <Check className="text-cream" /> Environment check: no distractions detected
              </span>
            )}
          </div>

          <div className="relative flex flex-1 items-center justify-center">
            <AnimatePresence mode="wait">
              {phase.kind === "check" ? (
                <motion.div key="check" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full w-full">
                  <EnvCheck onReady={() => setPhase({ kind: "intro", line: 0 })} />
                </motion.div>
              ) : phase.kind === "test" && phase.stage === "running" ? (
                <motion.div key={`run-${phase.index}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full w-full">
                  {(() => {
                    const done = () => setPhase({ kind: "test", index: phase.index, stage: "done" });
                    const Real = REAL_TESTS[tests[phase.index].id];
                    return Real ? <Real onDone={done} /> : <TestStage test={tests[phase.index]} onDone={done} />;
                  })()}
                </motion.div>
              ) : (
                <motion.div key="agent" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center">
                  <AgentAvatar speaking={speaking && !muted} />
                  <p className="mt-2 font-display text-[22px]">{agent.name}</p>
                  <p className="text-[12px] text-cream/40">{agent.role}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Caption */}
          <div className="relative z-10 px-6 pb-6 md:px-10">
            <div className="mx-auto min-h-[96px] max-w-2xl text-center">
              {line && <p className="font-display text-[20px] leading-snug text-cream md:text-[24px]">{line}</p>}
              {clickable && <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-cream/30">Click to continue</p>}
            </div>
            <div className="mt-4 flex items-center justify-center gap-3">
              {phase.kind === "intro" && phase.line === agent.greeting.length - 1 && !speaking && (
                <Button onClick={() => setPhase({ kind: "test", index: 0, stage: "brief" })}>
                  I’m ready <Arrow />
                </Button>
              )}
              {phase.kind === "test" && phase.stage === "brief" && !speaking && (
                <Button onClick={() => setPhase({ kind: "test", index: phase.index, stage: "running" })}>
                  Start {tests[phase.index].name} <Arrow />
                </Button>
              )}
              {phase.kind === "end" && phase.line === agent.closing.length - 1 && !speaking && (
                <Button onClick={() => router.push("/done")}>
                  End session <Arrow />
                </Button>
              )}
            </div>
          </div>

          {/* Self view */}
          {phase.kind !== "check" && <SelfView />}

          {/* Controls */}
          <div className="flex items-center justify-center gap-3 border-t border-cream/10 py-4">
            <Ctrl label={muted ? "Unmute" : "Mute"} active={!muted} onClick={() => setMuted(!muted)}>
              <path d="M10 3a2.5 2.5 0 012.5 2.5v4a2.5 2.5 0 01-5 0v-4A2.5 2.5 0 0110 3zM5 9.5a5 5 0 0010 0M10 14.5V17" />
            </Ctrl>
            <Ctrl label="Camera" active>
              <path d="M3 6.5A1.5 1.5 0 014.5 5h7A1.5 1.5 0 0113 6.5v7a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 013 13.5v-7zM13 9l4-2.5v7L13 11" />
            </Ctrl>
            <button
              onClick={() => router.push("/done")}
              className="ml-2 h-11 rounded-full bg-cream/10 px-5 text-[13px] text-cream/80 transition-colors hover:bg-garnet hover:text-cream"
            >
              Leave
            </button>
          </div>
        </section>

        {/* Plan */}
        <aside className="rounded-[24px] border border-cream/10 p-6">
          <p className="text-[12px] uppercase tracking-[0.16em] text-cream/40">Today’s battery</p>
          <p className="mt-2 font-display text-[28px]">
            {doneCount} / {tests.length}
          </p>
          <ol className="mt-6 space-y-1">
            {tests.map((t, i) => {
              const state = i < doneCount ? "done" : i === currentIdx ? "current" : "todo";
              return (
                <li
                  key={t.id}
                  className={`flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-[14px] transition-colors ${state === "current" ? "bg-cream/[0.07]" : ""}`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                      state === "done" ? "border-cream bg-cream text-ink" : state === "current" ? "border-garnet text-garnet" : "border-cream/20 text-cream/40"
                    }`}
                  >
                    {state === "done" ? <Check /> : i + 1}
                  </span>
                  <span className={state === "todo" ? "text-cream/45" : ""}>{t.name}</span>
                  <span className="ml-auto text-[12px] tabular-nums text-cream/35">{t.minutes}′</span>
                </li>
              );
            })}
          </ol>
          <p className="mt-8 text-[12px] leading-relaxed text-cream/35">Demo: word list, Stroop, digit span and reaction time are playable. The others are compressed to {agent.demoTestSeconds} seconds.</p>
        </aside>
      </div>
    </main>
  );
}

function useSpeaking(text: string): [boolean, () => void] {
  const [doneFor, setDoneFor] = useState("");
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setDoneFor(text), Math.min(7000, 1800 + text.length * 40));
    return () => clearTimeout(t);
  }, [text]);
  return [Boolean(text) && doneFor !== text, () => setDoneFor(text)];
}

function SelfView() {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    let stream: MediaStream | undefined;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      setOn(false);
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 400 }, audio: false })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (ref.current) ref.current.srcObject = s;
        setOn(true);
      })
      .catch(() => setOn(false));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="absolute right-5 top-16 z-20 h-[124px] w-[200px] overflow-hidden rounded-[18px] border border-cream/15 bg-[#222] md:h-[150px] md:w-[240px]">
      <video ref={ref} autoPlay muted playsInline className={`h-full w-full -scale-x-100 object-cover ${on ? "" : "hidden"}`} />
      {!on && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-cream/40">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.3">
            <circle cx="12" cy="9" r="4" />
            <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
          </svg>
          <span className="text-[11px]">{on === null ? "Connecting camera…" : "Camera off"}</span>
        </div>
      )}
      <span className="absolute bottom-2 left-3 text-[11px] text-cream/80">You</span>
    </div>
  );
}

function Ctrl({ children, label, active, onClick }: { children: React.ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${active ? "bg-cream/10 text-cream hover:bg-cream/15" : "bg-cream text-ink"}`}
    >
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

// Mock test screen: a minimal stimulus plus progress, compressed for the demo.
function TestStage({ test, onDone }: { test: CognitiveTest; onDone: () => void }) {
  const [p, setP] = useState(0);
  const [dot, setDot] = useState({ x: 50, y: 45, k: 0 });
  const [hits, setHits] = useState(0);
  const total = agent.demoTestSeconds * 1000;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const v = Math.min(1, (Date.now() - start) / total);
      setP(v);
      if (v >= 1) {
        clearInterval(id);
        setTimeout(() => doneRef.current(), 300);
      }
    }, 50);
    const d = setInterval(() => setDot((o) => ({ x: 20 + Math.random() * 60, y: 20 + Math.random() * 45, k: o.k + 1 })), 900);
    return () => {
      clearInterval(id);
      clearInterval(d);
    };
  }, [total]);

  return (
    <div className="relative h-full w-full">
      <div className="absolute left-1/2 top-20 -translate-x-1/2 text-center">
        <p className="text-[12px] uppercase tracking-[0.16em] text-cream/40">In progress</p>
        <p className="mt-1 font-display text-[26px]">{test.name}</p>
      </div>
      <AnimatePresence>
        <motion.button
          key={dot.k}
          onClick={() => setHits((h) => h + 1)}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute h-14 w-14 rounded-full bg-garnet"
          style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
          aria-label="Target"
        />
      </AnimatePresence>
      <div className="absolute bottom-6 left-1/2 w-[320px] -translate-x-1/2">
        <div className="h-[3px] rounded-full bg-cream/10">
          <div className="h-full rounded-full bg-cream" style={{ width: `${p * 100}%` }} />
        </div>
        <p className="mt-2 text-center text-[12px] text-cream/40">Click the circle when it appears · {hits} hits</p>
      </div>
    </div>
  );
}
