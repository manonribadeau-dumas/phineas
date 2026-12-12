"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import FlowHeader from "@/components/FlowHeader";
import { Arrow, Button, Check } from "@/components/ui";
import { blocks, questions, type BlockId, type Question } from "@/lib/config/questionnaire";
import { useStore } from "@/lib/store";
import type { AnswerValue } from "@/lib/types";

const blockOrder = Object.keys(blocks) as BlockId[];
const ease = [0.22, 1, 0.36, 1] as const;

export default function Questionnaire() {
  const router = useRouter();
  const { answers, setAnswer, qIndex, setQIndex } = useStore();
  const [dir, setDir] = useState(1);
  const idx = Math.min(qIndex, questions.length - 1);
  const q = questions[idx];
  const value = answers[q.id];

  const next = () => {
    setDir(1);
    if (idx >= questions.length - 1) router.push("/analysis");
    else setQIndex(idx + 1);
  };
  const back = () => {
    setDir(-1);
    if (idx === 0) router.push("/welcome");
    else setQIndex(idx - 1);
  };

  const answered = isAnswered(q, value);
  const blockNo = blockOrder.indexOf(q.block) + 1;

  return (
    <main className="min-h-screen">
      <FlowHeader step={2} within={idx / questions.length} />

      <section className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 pb-16 pt-32">
        <div className="flex items-center justify-between text-[13px] text-ink/45">
          <button onClick={back} className="flex items-center gap-2 hover:text-ink">
            <Arrow className="rotate-180" /> Back
          </button>
          <span>
            {blocks[q.block]} · {blockNo}/{blockOrder.length}
          </span>
          <span className="tabular-nums">
            {idx + 1} / {questions.length}
          </span>
        </div>

        <div className="relative flex flex-1 items-center py-12">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={q.id}
              custom={dir}
              initial={{ opacity: 0, y: dir * 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: dir * -24 }}
              transition={{ duration: 0.45, ease }}
              className="w-full"
            >
              <h1 className="font-display text-[36px] leading-[1.1] tracking-[-0.01em] md:text-[52px]">{q.title}</h1>
              {q.subtitle && <p className="mt-4 text-[16px] text-ink/50">{q.subtitle}</p>}
              <div className="mt-10">
                <Field q={q} value={value} onChange={(v) => setAnswer(q.id, v)} onAutoNext={next} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[13px] text-ink/40">{q.type === "text" || q.type === "multi" ? "Press Enter ↵ to continue" : ""}</span>
          {(q.type === "multi" || q.type === "text" || answered) && (
            <Button onClick={next} disabled={!answered && !q.optional}>
              {idx === questions.length - 1 ? "Finish" : !answered && q.optional ? "Skip" : "Continue"} <Arrow />
            </Button>
          )}
        </div>
      </section>
    </main>
  );
}

function isAnswered(q: Question, v: AnswerValue | undefined) {
  if (v === undefined) return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "string") return v.trim().length > 0;
  return true;
}

function Field({
  q,
  value,
  onChange,
  onAutoNext,
}: {
  q: Question;
  value: AnswerValue | undefined;
  onChange: (v: AnswerValue) => void;
  onAutoNext: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const auto = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(onAutoNext, 320);
  };

  useEffect(() => {
    if (q.type === "text") ref.current?.focus();
    if (q.type !== "multi" && q.type !== "text") return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey && (q.type === "multi" || document.activeElement === ref.current)) {
        e.preventDefault();
        const ok = Array.isArray(value) ? value.length > 0 : typeof value === "string" && value.trim();
        if (ok || q.optional) onAutoNext();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [q, value, onAutoNext]);

  if (q.type === "single")
    return (
      <div className="grid gap-2.5">
        {q.options!.map((o, i) => {
          const on = value === o.value;
          return (
            <motion.button
              key={o.value}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04, duration: 0.35 }}
              onClick={() => {
                onChange(o.value);
                auto();
              }}
              className={`flex items-center justify-between rounded-[18px] border px-6 py-4 text-left text-[17px] transition-colors ${
                on ? "border-ink bg-ink text-cream" : "border-ink/10 hover:border-ink/35"
              }`}
            >
              {o.label}
              <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${on ? "border-garnet bg-garnet" : "border-ink/20"}`}>
                {on && <span className="h-1.5 w-1.5 rounded-full bg-cream" />}
              </span>
            </motion.button>
          );
        })}
      </div>
    );

  if (q.type === "multi") {
    const arr = Array.isArray(value) ? value : [];
    return (
      <div className="grid gap-2.5 sm:grid-cols-2">
        {q.options!.map((o, i) => {
          const on = arr.includes(o.value);
          const exclusive = o.value === "none" || o.value.startsWith("none_") || o.value === "not_much_honestly";
          return (
            <motion.button
              key={o.value}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.03, duration: 0.35 }}
              onClick={() => {
                if (on) onChange(arr.filter((x) => x !== o.value));
                else if (exclusive) onChange([o.value]);
                else
                  onChange([
                    ...arr.filter((x) => x !== "none" && !x.startsWith("none_") && x !== "not_much_honestly"),
                    o.value,
                  ]);
              }}
              className={`flex items-center gap-4 rounded-[18px] border px-5 py-4 text-left text-[16px] transition-colors ${
                on ? "border-ink bg-ink text-cream" : "border-ink/10 hover:border-ink/35"
              }`}
            >
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border ${on ? "border-garnet bg-garnet text-cream" : "border-ink/20"}`}>
                {on && <Check />}
              </span>
              {o.label}
            </motion.button>
          );
        })}
      </div>
    );
  }

  if (q.type === "scale") {
    return (
      <div>
        <div className="grid grid-cols-5 gap-3">
          {[1, 2, 3, 4, 5].map((n) => {
            const on = value === n;
            return (
              <button
                key={n}
                onClick={() => {
                  onChange(n);
                  auto();
                }}
                className={`aspect-square max-h-28 rounded-[22px] border font-display text-[34px] transition-all ${
                  on ? "scale-[1.03] border-garnet bg-garnet text-cream" : "border-ink/10 hover:border-ink/35"
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex justify-between text-[13px] text-ink/45">
          <span>{q.scale?.minLabel}</span>
          <span>{q.scale?.maxLabel}</span>
        </div>
      </div>
    );
  }

  return (
    <textarea
      ref={ref}
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      rows={4}
      placeholder={q.placeholder}
      className="w-full resize-none rounded-[22px] border border-ink/10 bg-white/60 p-6 text-[19px] font-light leading-relaxed placeholder:text-ink/30 focus:border-ink/30"
    />
  );
}
