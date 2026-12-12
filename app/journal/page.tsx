"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import AppShell from "@/components/AppShell";
import { Bars, Dots, Lines } from "@/components/Charts";
import { Button, Check, Eyebrow } from "@/components/ui";
import { dictationDemo, points } from "@/lib/config/tracking";
import { demoHistory, parseJournal, todayKey, type JournalFacts } from "@/lib/journal";
import { useTrack } from "@/lib/trackStore";

const ease = [0.22, 1, 0.36, 1] as const;

type Rec = { start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; continuous: boolean; interimResults: boolean; lang: string };

export default function Journal() {
  const today = todayKey();
  const { journal, saveJournal } = useTrack();
  const existing = journal[today];
  const [text, setText] = useState(existing?.text ?? "");
  const [listening, setListening] = useState(false);
  const [saved, setSaved] = useState(Boolean(existing));
  const recRef = useRef<Rec | null>(null);
  const typer = useRef<ReturnType<typeof setInterval>>(undefined);
  const baseText = useRef("");

  const facts = useMemo(() => parseJournal(text), [text]);
  useEffect(() => () => clearInterval(typer.current), []);

  // Real dictation when the browser supports it; otherwise a scripted dictation for the demo.
  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      clearInterval(typer.current);
      setListening(false);
      return;
    }
    setSaved(false);
    setListening(true);
    baseText.current = text ? text.trimEnd() + " " : "";
    const W = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const SR = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    const simulate = () => {
      let n = 0;
      clearInterval(typer.current);
      typer.current = setInterval(() => {
        n += 2;
        setText(baseText.current + dictationDemo.slice(0, n));
        if (n >= dictationDemo.length) {
          clearInterval(typer.current);
          setListening(false);
        }
      }, 28);
    };
    if (!SR) return simulate();
    try {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";
      let got = false;
      rec.onresult = (e) => {
        got = true;
        const said = Array.from(e.results).map((r) => r[0].transcript).join(" ");
        setText(baseText.current + said);
      };
      rec.onerror = () => {
        if (!got) simulate();
      };
      rec.onend = () => {
        if (got) setListening(false);
      };
      recRef.current = rec;
      rec.start();
    } catch {
      simulate();
    }
  };

  const save = () => {
    saveJournal(today, { text, facts }, !existing);
    setSaved(true);
  };

  // Dashboard data: 29 demo days + today.
  const history = useMemo(() => demoHistory(30), []);
  const todayPoint = {
    sleep: facts.sleep ?? 0,
    energy: facts.energy ?? history[history.length - 1].energy,
    mood: facts.mood ?? history[history.length - 1].mood,
    active: Boolean(facts.activity && facts.activity !== "None"),
  };
  const sleep = [...history.map((d) => d.sleep), todayPoint.sleep];
  const energy = [...history.map((d) => d.energy), todayPoint.energy];
  const mood = [...history.map((d) => d.mood), todayPoint.mood];
  const active = [...history.map((d) => d.active), todayPoint.active];
  const focus = history.map((d) => d.focus);
  const avg = (a: number[]) => Math.round((a.reduce((s, x) => s + x, 0) / a.length) * 10) / 10;
  // 3-day rolling average, so 1-5 ratings read as a trend rather than steps.
  const smooth = (a: number[]) => a.map((_, i) => avg(a.slice(Math.max(0, i - 2), i + 1)));
  const last7 = sleep.slice(-8, -1);
  const prev7 = sleep.slice(-15, -8);

  return (
    <AppShell>
      <h1 className="pt-2 font-display text-[40px] leading-[1.05] md:text-[54px]">Tell me about your day.</h1>

      {/* Entry */}
      <section className="mt-8">
        <div className={`relative rounded-[24px] border bg-white/60 p-2 transition-colors ${listening ? "border-garnet" : "border-ink/10 focus-within:border-ink/30"}`}>
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSaved(false);
            }}
            rows={5}
            placeholder="Type or dictate. A few sentences are enough: how you slept, what you did, how you felt…"
            className="block min-h-[160px] w-full resize-none bg-transparent px-5 pb-16 pt-4 text-[18px] font-light leading-relaxed placeholder:text-ink/35"
          />
          <div className="absolute bottom-4 left-5 right-4 flex items-center justify-between">
            <span className="text-[12px] text-ink/40">{listening ? "Listening…" : "Tap the mic to dictate"}</span>
            <button
              onClick={toggleMic}
              aria-label={listening ? "Stop dictation" : "Dictate"}
              className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-colors ${listening ? "bg-garnet text-cream" : "bg-ink text-cream hover:bg-ink/85"}`}
            >
              {listening && (
                <motion.span
                  className="absolute inset-0 rounded-full border-2 border-garnet"
                  animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                />
              )}
              <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M10 3a2.5 2.5 0 012.5 2.5v4a2.5 2.5 0 01-5 0v-4A2.5 2.5 0 0110 3zM5 9.5a5 5 0 0010 0M10 14.5V17" />
              </svg>
            </button>
          </div>
        </div>

      </section>

      {/* What the entry covers: a tick when mentioned, a question mark when missing */}
      <section className="mt-5">
        <div className="flex flex-wrap gap-2">
          {factChecks(facts).map((c) => (
            <motion.span
              key={c.label}
              layout
              title={c.value ?? "Not mentioned yet"}
              className={`flex items-center gap-1.5 rounded-full py-1.5 pl-3 pr-1.5 text-[13px] transition-colors duration-500 ${
                c.value ? "bg-garnet/[0.09] text-ink" : "border border-ink/[0.09] text-ink/45"
              }`}
            >
              {c.label}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={c.value ? "yes" : "no"}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-medium ${
                    c.value ? "bg-garnet text-cream" : "bg-ink/[0.06] text-ink/45"
                  }`}
                >
                  {c.value ? <Check /> : "?"}
                </motion.span>
              </AnimatePresence>
            </motion.span>
          ))}
        </div>
        <div className="mt-6 flex items-center gap-4">
          <Button onClick={save} disabled={!text.trim() || saved}>
            {saved ? (
              <>
                <Check /> Saved for today
              </>
            ) : (
              "Save today"
            )}
          </Button>
          {!existing && <span className="text-[13px] text-ink/45">+{points.journal} pts</span>}
        </div>
      </section>

      {/* Dashboard */}
      <section className="mt-20">
        <Eyebrow>My dashboard · last 30 days</Eyebrow>
        <h2 className="mt-3 font-display text-[34px] leading-tight md:text-[44px]">Your curves.</h2>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Card title="Sleep" big={`${avg(last7)} h`} sub={`7-day average · ${avg(last7) >= avg(prev7) ? "+" : ""}${Math.round((avg(last7) - avg(prev7)) * 10) / 10} h vs previous week`}>
            <Bars values={sleep} max={9} target={7} labels={["30 days ago", "Today"]} />
            <p className="mt-3 text-[12px] text-ink/40">Dashed line: your 7 h target.</p>
          </Card>
          <Card title="Energy and mood" big={`${energy[energy.length - 1]}/5`} sub="Today’s energy · mood dashed">
            <Lines series={[{ values: smooth(energy) }, { values: smooth(mood), dashed: true }]} min={1} max={5} labels={["30 days ago", "Today"]} />
          </Card>
          <Card title="Active days" big={`${active.slice(-7).filter(Boolean).length} / 7`} sub="This week · goal: 3">
            <Dots values={active} />
          </Card>
          <Card title="Training score" big={`${focus[focus.length - 1]}`} sub={`+${focus[focus.length - 1] - focus[0]} pts in 30 days · attention & memory`}>
            <Lines series={[{ values: focus, accent: true }]} min={30} max={80} labels={["30 days ago", "Yesterday"]} />
          </Card>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
          className="mt-4 rounded-[22px] border border-ink/[0.07] bg-[linear-gradient(120deg,rgba(155,27,48,0.10),rgba(155,27,48,0.02))] p-7"
        >
          <p className="text-[12px] uppercase tracking-[0.16em] text-garnet">Phineas noticed</p>
          <p className="mt-3 max-w-2xl font-display text-[24px] leading-snug">
            On days after 7 hours of sleep, your training score is 14% higher. Your nights are your best lever.
          </p>
        </motion.div>
      </section>
    </AppShell>
  );
}

function Card({ title, big, sub, children }: { title: string; big: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[22px] border border-ink/[0.09] p-6">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[12px] uppercase tracking-[0.14em] text-ink/40">{title}</p>
        <p className="font-display text-[28px] leading-none">{big}</p>
      </div>
      <p className="mt-1 text-right text-[12px] text-ink/45">{sub}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function factChecks(f: JournalFacts): { label: string; value?: string }[] {
  const scale = (n?: number) => (n ? `${n}/5` : undefined);
  return [
    { label: "Sleep", value: f.sleep ? `${f.sleep} h` : undefined },
    { label: "Activity", value: f.activity },
    { label: "Outside", value: f.outside === undefined ? undefined : f.outside ? "Yes" : "No" },
    { label: "Food", value: f.food },
    { label: "Mood", value: scale(f.mood) },
    { label: "Energy", value: scale(f.energy) },
    { label: "Health", value: f.sick === undefined ? undefined : f.sick ? "Unwell" : "Fine" },
  ];
}
