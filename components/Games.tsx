"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Game } from "@/lib/config/tracking";

// Mini-game engines. Each calls onFinish(score) once.
// Space bar = tap, for every engine that has a single action.

type Props = { onFinish: (score: number) => void };

function useSpace(handler: () => void) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        ref.current();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
}

function Progress({ value }: { value: number }) {
  return (
    <div className="h-[3px] w-full rounded-full bg-ink/[0.07]">
      <div className="h-full rounded-full bg-ink transition-all duration-300" style={{ width: `${value * 100}%` }} />
    </div>
  );
}

function Feedback({ k, ok }: { k: number; ok: boolean | null }) {
  return (
    <AnimatePresence>
      {ok !== null && (
        <motion.span
          key={k}
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.7 }}
          className={`absolute left-1/2 top-4 -translate-x-1/2 text-[13px] font-medium ${ok ? "text-ink" : "text-garnet"}`}
        >
          {ok ? "Good" : "Missed"}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

// ---------- Reflex: median reaction time over 5 trials ----------
function Reaction({ onFinish }: Props) {
  const [state, setState] = useState<"wait" | "go" | "early">("wait");
  const [times, setTimes] = useState<number[]>([]);
  const shownAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const TRIALS = 5;

  const arm = useCallback(() => {
    setState("wait");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      shownAt.current = performance.now();
      setState("go");
    }, 1000 + Math.random() * 1600);
  }, []);

  useEffect(() => {
    arm();
    return () => clearTimeout(timer.current);
  }, [arm]);

  const tap = () => {
    if (state === "wait") {
      clearTimeout(timer.current);
      setState("early");
      setTimeout(arm, 900);
      return;
    }
    if (state !== "go") return;
    const t = Math.round(performance.now() - shownAt.current);
    const next = [...times, t];
    setTimes(next);
    if (next.length >= TRIALS) {
      const s = [...next].sort((a, b) => a - b);
      onFinish(s[Math.floor(s.length / 2)]);
    } else arm();
  };
  useSpace(tap);

  return (
    <div className="flex flex-col items-center">
      <Progress value={times.length / TRIALS} />
      <button onClick={tap} className="mt-8 flex h-[320px] w-full items-center justify-center rounded-[24px] border border-ink/[0.08]">
        {state === "go" && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.08 }} className="h-28 w-28 rounded-full bg-garnet" />}
        {state === "wait" && <span className="text-[15px] text-ink/40">Wait for the circle…</span>}
        {state === "early" && <span className="text-[15px] text-garnet">Too soon. Wait for it.</span>}
      </button>
      <p className="mt-4 text-[13px] text-ink/45">{times.length ? `Last: ${times[times.length - 1]} ms` : "Tap or press space"}</p>
    </div>
  );
}

// ---------- Stream engine, shared by Hold Back (go/no-go) and Focus Hunt ----------
function Stream({
  onFinish,
  items,
  isTarget,
  render,
  interval,
  hint,
}: Props & { items: string[]; isTarget: (s: string) => boolean; render: (s: string) => React.ReactNode; interval: number; hint: string }) {
  const [i, setI] = useState(-1);
  const idx = useRef(-1);
  const responded = useRef(false);
  const score = useRef({ ok: 0, total: 0 });
  const [fb, setFb] = useState<{ k: number; ok: boolean | null }>({ k: 0, ok: null });

  useEffect(() => {
    const id = setInterval(() => {
      const cur = idx.current;
      if (cur >= 0 && !responded.current) {
        // Silence on a non-target is correct; silence on a target is a miss.
        score.current.total++;
        if (!isTarget(items[cur])) score.current.ok++;
        else setFb((f) => ({ k: f.k + 1, ok: false }));
      }
      responded.current = false;
      if (cur + 1 >= items.length) {
        clearInterval(id);
        setTimeout(() => onFinish(Math.round((score.current.ok / Math.max(1, score.current.total)) * 100)), 200);
        return;
      }
      idx.current = cur + 1;
      setI(cur + 1);
    }, interval);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tap = () => {
    if (i < 0 || responded.current) return;
    responded.current = true;
    const ok = isTarget(items[i]);
    score.current.total++;
    if (ok) score.current.ok++;
    setFb((f) => ({ k: f.k + 1, ok }));
  };
  useSpace(tap);

  return (
    <div className="flex flex-col items-center">
      <Progress value={(i + 1) / items.length} />
      <button onClick={tap} className="relative mt-8 flex h-[320px] w-full items-center justify-center rounded-[24px] border border-ink/[0.08]">
        <Feedback k={fb.k} ok={fb.ok} />
        <AnimatePresence mode="wait">
          {i >= 0 && (
            <motion.span key={i} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
              {render(items[i])}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <p className="mt-4 text-[13px] text-ink/45">{hint}</p>
    </div>
  );
}

function makeSeq(n: number, rate: number, target: string, others: string[]) {
  return Array.from({ length: n }, () => (Math.random() < rate ? target : others[Math.floor(Math.random() * others.length)]));
}

function GoNoGo({ onFinish }: Props) {
  const [items] = useState(() => makeSeq(22, 0.75, "ring", ["dot"]).map((x) => (x === "ring" ? "go" : "stop")));
  return (
    <Stream
      onFinish={onFinish}
      items={items}
      interval={850}
      isTarget={(s) => s === "go"}
      hint="Tap on every ring. Stay still on the filled circle."
      render={(s) => (s === "go" ? <span className="block h-28 w-28 rounded-full border-[10px] border-ink" /> : <span className="block h-28 w-28 rounded-full bg-garnet" />)}
    />
  );
}

function Focus({ onFinish }: Props) {
  const [items] = useState(() => makeSeq(28, 0.25, "X", ["A", "K", "M", "R", "T", "V", "H", "N"]));
  return (
    <Stream
      onFinish={onFinish}
      items={items}
      interval={750}
      isTarget={(s) => s === "X"}
      hint="Tap only on X."
      render={(s) => <span className={`font-display text-[120px] leading-none ${s === "X" ? "text-garnet" : ""}`}>{s}</span>}
    />
  );
}

// ---------- 2-Back ----------
function NBack({ onFinish }: Props) {
  const N = 20;
  const [seq] = useState(() => {
    const s: number[] = [];
    for (let k = 0; k < N; k++) s.push(k >= 2 && Math.random() < 0.33 ? s[k - 2] : Math.floor(Math.random() * 9));
    return s;
  });
  const [i, setI] = useState(-1);
  const idx = useRef(-1);
  const [lit, setLit] = useState(true);
  const responded = useRef(false);
  const score = useRef({ ok: 0, total: 0 });
  const [fb, setFb] = useState<{ k: number; ok: boolean | null }>({ k: 0, ok: null });
  const isMatch = (k: number) => k >= 2 && seq[k] === seq[k - 2];

  useEffect(() => {
    const id = setInterval(() => {
      const cur = idx.current;
      if (cur >= 2 && !responded.current) {
        score.current.total++;
        if (!isMatch(cur)) score.current.ok++;
        else setFb((f) => ({ k: f.k + 1, ok: false }));
      }
      responded.current = false;
      if (cur + 1 >= N) {
        clearInterval(id);
        setTimeout(() => onFinish(Math.round((score.current.ok / Math.max(1, score.current.total)) * 100)), 200);
        return;
      }
      idx.current = cur + 1;
      setI(cur + 1);
      setLit(true);
      setTimeout(() => setLit(false), 900);
    }, 1700);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tap = () => {
    if (i < 2 || responded.current) return;
    responded.current = true;
    const ok = isMatch(i);
    score.current.total++;
    if (ok) score.current.ok++;
    setFb((f) => ({ k: f.k + 1, ok }));
  };
  useSpace(tap);

  return (
    <div className="flex flex-col items-center">
      <Progress value={(i + 1) / N} />
      <div className="relative mt-8 grid w-[300px] grid-cols-3 gap-3">
        <Feedback k={fb.k} ok={fb.ok} />
        {Array.from({ length: 9 }, (_, k) => (
          <div
            key={k}
            className={`aspect-square rounded-[16px] border transition-colors duration-150 ${i >= 0 && seq[i] === k && lit ? "border-ink bg-ink" : "border-ink/[0.1]"}`}
          />
        ))}
      </div>
      <button onClick={tap} className="mt-8 h-14 w-[300px] rounded-full bg-garnet text-[15px] font-medium text-cream hover:bg-garnet-dark disabled:opacity-40" disabled={i < 2}>
        Match (space)
      </button>
      <p className="mt-4 text-[13px] text-ink/45">Same square as two steps back? Tap Match.</p>
    </div>
  );
}

// ---------- Rule Switch ----------
function Switch({ onFinish }: Props) {
  const N = 16;
  const [trials] = useState(() => {
    let rule: "parity" | "size" = "parity";
    return Array.from({ length: N }, (_, k) => {
      if (k > 0 && Math.random() < 0.4) rule = rule === "parity" ? "size" : "parity";
      const nums = [1, 2, 3, 4, 6, 7, 8, 9];
      return { rule, n: nums[Math.floor(Math.random() * nums.length)] };
    });
  });
  const [i, setI] = useState(0);
  const ok = useRef(0);
  const [fb, setFb] = useState<{ k: number; ok: boolean | null }>({ k: 0, ok: null });
  const t = trials[Math.min(i, N - 1)];
  const labels = t.rule === "parity" ? ["Odd", "Even"] : ["Low (1–4)", "High (6–9)"];

  const answer = (side: 0 | 1) => {
    if (i >= N) return;
    const right = t.rule === "parity" ? (t.n % 2 === 0 ? 1 : 0) : t.n > 5 ? 1 : 0;
    const good = side === right;
    if (good) ok.current++;
    setFb((f) => ({ k: f.k + 1, ok: good }));
    if (i + 1 >= N) setTimeout(() => onFinish(Math.round((ok.current / N) * 100)), 250);
    setI(i + 1);
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") answer(0);
      if (e.key === "ArrowRight") answer(1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  return (
    <div className="flex flex-col items-center">
      <Progress value={i / N} />
      <div className="relative mt-8 flex h-[260px] w-full flex-col items-center justify-center rounded-[24px] border border-ink/[0.08]">
        <Feedback k={fb.k} ok={fb.ok} />
        <motion.p key={`r${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[12px] font-medium uppercase tracking-[0.2em] text-garnet">
          {t.rule === "parity" ? "Odd or even?" : "Low or high?"}
        </motion.p>
        <motion.p key={`n${i}`} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-3 font-display text-[110px] leading-none">
          {t.n}
        </motion.p>
      </div>
      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        {labels.map((l, k) => (
          <button key={l} onClick={() => answer(k as 0 | 1)} className="h-14 rounded-full border border-ink/15 text-[15px] font-medium hover:bg-ink hover:text-cream">
            {k === 0 ? "← " : ""}
            {l}
            {k === 1 ? " →" : ""}
          </button>
        ))}
      </div>
    </div>
  );
}

export function GameEngine({ game, onFinish }: { game: Game; onFinish: (score: number) => void }) {
  switch (game.engine) {
    case "reaction":
      return <Reaction onFinish={onFinish} />;
    case "gonogo":
      return <GoNoGo onFinish={onFinish} />;
    case "focus":
      return <Focus onFinish={onFinish} />;
    case "nback":
      return <NBack onFinish={onFinish} />;
    case "switch":
      return <Switch onFinish={onFinish} />;
  }
}
