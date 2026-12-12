"use client";

// Playable tests for the demo (dark session screen). Each calls onDone(score 0-100, readable result).
// Other tests of the battery stay compressed mocks (see TestStage in app/session/page.tsx).

import { useEffect, useMemo, useRef, useState } from "react";

export type OnDone = (score: number, result: string) => void;
const clamp = (n: number) => Math.max(1, Math.min(99, Math.round(n)));
const now = () => performance.now();

const btn = "rounded-full bg-cream px-6 py-2.5 text-[14px] font-medium text-ink transition-colors hover:bg-cream/90";

/* ---------- Reaction time ---------- */
const TRIALS = 5;
export function ReactionTest({ onDone }: { onDone: OnDone }) {
  const [phase, setPhase] = useState<"idle" | "wait" | "go" | "early">("idle");
  const [times, setTimes] = useState<number[]>([]);
  const t0 = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const start = () => {
    setPhase("wait");
    timer.current = setTimeout(() => {
      t0.current = now();
      setPhase("go");
    }, 1200 + Math.random() * 1800);
  };
  const click = () => {
    if (phase === "idle" || phase === "early") return start();
    if (phase === "wait") {
      if (timer.current) clearTimeout(timer.current);
      return setPhase("early");
    }
    const all = [...times, now() - t0.current];
    setTimes(all);
    if (all.length >= TRIALS) {
      const avg = all.reduce((a, b) => a + b, 0) / all.length;
      onDone(clamp(100 - (avg - 220) / 3), `${Math.round(avg)} ms on average`);
    } else start();
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6">
      <button
        onClick={click}
        aria-label="Reaction area"
        className={`h-48 w-48 rounded-full transition-colors duration-75 ${phase === "go" ? "bg-garnet" : phase === "early" ? "bg-cream/30" : "bg-cream/10"}`}
      />
      <p className="text-[15px] text-cream/70">
        {phase === "idle" && "Click the circle to start."}
        {phase === "wait" && "Wait for red…"}
        {phase === "go" && "Click!"}
        {phase === "early" && "Too early. Click to retry this one."}
      </p>
      <p className="text-[12px] text-cream/40">
        Trial {Math.min(times.length + 1, TRIALS)}/{TRIALS}
        {times.length ? ` · last: ${Math.round(times[times.length - 1])} ms` : ""}
      </p>
    </div>
  );
}

/* ---------- Stroop ---------- */
const COLOURS = [
  { name: "RED", hex: "#e5484d" },
  { name: "BLUE", hex: "#3e8bff" },
  { name: "GREEN", hex: "#30a46c" },
  { name: "YELLOW", hex: "#f5c518" },
];
const N = 12;
export function StroopTest({ onDone }: { onDone: OnDone }) {
  const trials = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => ({
        word: COLOURS[(i * 7 + 1) % 4],
        ink: COLOURS[(i * 3 + (i % 3 === 0 ? 1 : 2)) % 4],
      })),
    [],
  );
  const [i, setI] = useState(-1);
  const [right, setRight] = useState(0);
  const tStart = useRef(0);
  const rts = useRef<number[]>([]);

  if (i < 0)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
        <p className="text-[15px] text-cream/70">
          Example: <span className="font-display text-[28px]" style={{ color: "#3e8bff" }}>RED</span> → answer “Blue”.
        </p>
        <button
          className={btn}
          onClick={() => {
            setI(0);
            tStart.current = now();
          }}
        >
          Start
        </button>
      </div>
    );

  const t = trials[i];
  const answer = (hex: string) => {
    rts.current.push(now() - tStart.current);
    const r = right + (hex === t.ink.hex ? 1 : 0);
    setRight(r);
    if (i + 1 >= N) {
      const avg = rts.current.reduce((a, b) => a + b, 0) / N;
      onDone(clamp((r / N) * 70 + (100 - (avg - 600) / 20) * 0.3), `${r}/${N} correct, ${Math.round(avg)} ms`);
    } else {
      setI(i + 1);
      tStart.current = now();
    }
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-10">
      <p className="text-[12px] text-cream/40">
        {i + 1}/{N}
      </p>
      <p className="font-display text-[72px] leading-none tracking-wide" style={{ color: t.ink.hex }}>
        {t.word.name}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {COLOURS.map((c) => (
          <button key={c.hex} onClick={() => answer(c.hex)} className="rounded-[14px] border border-cream/15 px-6 py-3 text-[14px] hover:bg-cream/10">
            {c.name.charAt(0) + c.name.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Digit span ---------- */
const seq = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 9) + 1).join("");
export function DigitSpanTest({ onDone }: { onDone: OnDone }) {
  const [len, setLen] = useState(3);
  const [target, setTarget] = useState("");
  const [shown, setShown] = useState(-1);
  const [answer, setAnswer] = useState("");
  const [started, setStarted] = useState(false);
  const [miss, setMiss] = useState(0);

  const launch = (n: number) => {
    setTarget(seq(n));
    setShown(0);
    setAnswer("");
  };
  useEffect(() => {
    if (shown < 0 || !target) return;
    const t = setTimeout(() => setShown(shown + 1 < target.length ? shown + 1 : -1), 900);
    return () => clearTimeout(t);
  }, [shown, target]);

  const finish = (max: number) => onDone(clamp((max - 3) * 18 + 10), `Span of ${max}`);
  const submit = () => {
    if (answer === target) {
      if (len >= 9) return finish(9);
      setLen(len + 1);
      setMiss(0);
      launch(len + 1);
    } else if (miss >= 1) finish(len - 1);
    else {
      setMiss(1);
      launch(len);
    }
  };

  if (!started)
    return (
      <div className="flex h-full items-center justify-center">
        <button
          className={btn}
          onClick={() => {
            setStarted(true);
            launch(3);
          }}
        >
          Start
        </button>
      </div>
    );

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8">
      <p className="text-[12px] text-cream/40">
        {len} digits{miss ? " · second try" : ""}
      </p>
      {shown >= 0 ? (
        <p key={shown} className="font-display text-[96px] leading-none">
          {target[shown]}
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex gap-3"
        >
          <input
            autoFocus
            inputMode="numeric"
            value={answer}
            onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ""))}
            className="w-56 rounded-[14px] border border-cream/20 bg-transparent px-4 py-3 text-center text-[28px] tracking-[0.3em] text-cream"
          />
          <button className={btn}>Submit</button>
        </form>
      )}
    </div>
  );
}

/* ---------- Word list (learn, then recall) ---------- */
const WORDS = ["lemon", "piano", "river", "candle", "horse", "coat", "storm", "fork", "garden", "suitcase"];
const LEARN_S = 30;

export function WordListTest({ onDone }: { onDone: OnDone }) {
  const [phase, setPhase] = useState<"intro" | "learn" | "recall">("intro");
  const [left, setLeft] = useState(LEARN_S);
  const [txt, setTxt] = useState("");

  useEffect(() => {
    if (phase !== "learn") return;
    const t = setTimeout(() => (left <= 1 ? setPhase("recall") : setLeft(left - 1)), 1000);
    return () => clearTimeout(t);
  }, [phase, left]);

  if (phase === "intro")
    return (
      <div className="flex h-full items-center justify-center">
        <button onClick={() => setPhase("learn")} className={btn}>
          Show the words ({LEARN_S} s)
        </button>
      </div>
    );

  if (phase === "learn")
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6">
        <div className="grid w-full max-w-md grid-cols-2 gap-3">
          {WORDS.map((w) => (
            <p key={w} className="rounded-[14px] border border-cream/15 py-3 text-center font-display text-[22px]">
              {w}
            </p>
          ))}
        </div>
        <p className="text-[13px] text-cream/50">
          {left} s ·{" "}
          <button onClick={() => setPhase("recall")} className="underline underline-offset-4 hover:text-cream">
            I’m ready
          </button>
        </p>
      </div>
    );

  const submit = () => {
    const said = new Set(txt.toLowerCase().split(/[\s,;]+/).filter(Boolean));
    const n = WORDS.filter((w) => said.has(w)).length;
    onDone(clamp(n * 10 - 5), `${n} words out of 10`);
  };
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <p className="text-[14px] text-cream/60">Type every word you remember, separated by spaces.</p>
      <textarea
        autoFocus
        value={txt}
        onChange={(e) => setTxt(e.target.value)}
        rows={3}
        className="w-full max-w-md rounded-[14px] border border-cream/15 bg-transparent p-4 text-[16px] outline-none focus:border-cream/50"
      />
      <button onClick={submit} className={btn}>
        Done
      </button>
    </div>
  );
}

export const REAL_TESTS: Record<string, (p: { onDone: OnDone }) => React.ReactElement> = {
  reaction: ReactionTest,
  stroop: StroopTest,
  span: DigitSpanTest,
  words: WordListTest,
};
