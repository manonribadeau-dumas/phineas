"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import FlowHeader from "@/components/FlowHeader";
import { Arrow, Button, Check } from "@/components/ui";
import { blockIntros, blocks, questionPages, type Question } from "@/lib/config/questionnaire";
import { useStore } from "@/lib/store";
import type { AnswerValue } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;

// One page per block: every question of the block is on the same page.
export default function Questionnaire() {
  const router = useRouter();
  const { answers, setAnswer, qIndex, setQIndex } = useStore();
  const [dir, setDir] = useState(1);
  const pages = questionPages(answers);
  const idx = Math.min(qIndex, pages.length - 1);
  const page = pages[idx];
  const intro = blockIntros[page.block];
  const remaining = page.questions.filter((q) => !q.optional && !isAnswered(q, answers[q.id])).length;
  const last = idx >= pages.length - 1;

  const next = () => {
    if (remaining) return;
    setDir(1);
    window.scrollTo({ top: 0 });
    if (last) router.push("/auth");
    else setQIndex(idx + 1);
  };
  const back = () => {
    setDir(-1);
    window.scrollTo({ top: 0 });
    if (idx === 0) router.push("/");
    else setQIndex(idx - 1);
  };

  return (
    <main className="min-h-screen">
      <FlowHeader step={2} within={idx / pages.length} />

      <section className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 pt-32">
        <div className="flex items-center justify-between text-[13px] text-ink/45">
          <button onClick={back} className="flex items-center gap-2 hover:text-ink">
            <Arrow className="rotate-180" /> Back
          </button>
          <span>{blocks[page.block]}</span>
          <span className="tabular-nums">
            {idx + 1} / {pages.length}
          </span>
        </div>

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={page.block}
            custom={dir}
            initial={{ opacity: 0, y: dir * 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: dir * -24 }}
            transition={{ duration: 0.45, ease }}
            className="w-full flex-1 py-12"
          >
            <h1 className="font-display text-[40px] leading-[1.08] tracking-[-0.01em] md:text-[56px]">{intro.title}</h1>
            {intro.text && <p className="mt-4 max-w-2xl text-[17px] text-ink/55">{intro.text}</p>}

            <div className="mt-12 space-y-14">
              {page.questions.map((q, n) => (
                <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
                  <div className="flex gap-4">
                    <span className="mt-2 text-[13px] tabular-nums text-garnet">{String(n + 1).padStart(2, "0")}</span>
                    <div className="flex-1">
                      <h2 className="font-display text-[24px] leading-[1.2] md:text-[30px]">{q.title}</h2>
                      {q.subtitle && <p className="mt-2 text-[15px] text-ink/50">{q.subtitle}</p>}
                      <div className="mt-6">
                        <Field q={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="sticky bottom-0 -mx-6 flex items-center justify-between border-t border-ink/[0.06] bg-cream/90 px-6 py-4 backdrop-blur-md">
          <span className="text-[13px] text-ink/40">
            {remaining ? `${remaining} answer${remaining > 1 ? "s" : ""} left on this page` : "All set"}
          </span>
          <Button onClick={next} disabled={remaining > 0}>
            {last ? "Finish" : "Continue"} <Arrow />
          </Button>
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

function Field({ q, value, onChange }: { q: Question; value: AnswerValue | undefined; onChange: (v: AnswerValue) => void }) {
  if (q.type === "single")
    return (
      <div className={`grid gap-2.5 ${{ 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2" }[q.options!.length] ?? ""}`}>
        {q.options!.map((o, i) => {
          const on = value === o.value;
          return (
            <motion.button
              key={o.value}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04, duration: 0.35 }}
              onClick={() => onChange(o.value)}
              className={`flex items-center justify-between gap-3 rounded-[16px] border px-5 py-3.5 text-left text-[16px] transition-colors ${
                on ? "border-ink bg-ink text-cream" : "border-ink/10 hover:border-ink/35"
              }`}
            >
              {o.label}
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${on ? "border-garnet bg-garnet" : "border-ink/20"}`}>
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
          const exclusive = o.value === "none" || o.value.startsWith("none_");
          return (
            <motion.button
              key={o.value}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.03, duration: 0.35 }}
              onClick={() => {
                if (on) onChange(arr.filter((x) => x !== o.value));
                else if (exclusive) onChange([o.value]);
                else onChange([...arr.filter((x) => x !== "none" && !x.startsWith("none_")), o.value]);
              }}
              className={`flex items-center gap-4 rounded-[16px] border px-5 py-3.5 text-left text-[16px] transition-colors ${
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
    const max = q.scale?.max ?? 5;
    return (
      <div>
        <div className="grid gap-2 md:gap-3" style={{ gridTemplateColumns: `repeat(${max}, minmax(0, 1fr))` }}>
          {Array.from({ length: max }, (_, k) => k + 1).map((n) => {
            const on = value === n;
            return (
              <button
                key={n}
                onClick={() => onChange(n)}
                className={`aspect-square max-h-24 rounded-[16px] border font-display text-[22px] transition-all md:rounded-[20px] md:text-[30px] ${
                  on ? "scale-[1.03] border-garnet bg-garnet text-cream" : "border-ink/10 hover:border-ink/35"
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex justify-between text-[13px] text-ink/45">
          <span>{q.scale?.minLabel}</span>
          <span>{q.scale?.maxLabel}</span>
        </div>
      </div>
    );
  }

  const short = q.id === "age" || q.id.endsWith("name");
  return (
    <textarea
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      rows={short ? 1 : 3}
      placeholder={q.placeholder}
      className="w-full resize-none rounded-[16px] border border-ink/10 bg-white/60 px-6 py-4 text-[18px] font-light leading-relaxed placeholder:text-ink/30 focus:border-ink/30"
    />
  );
}
