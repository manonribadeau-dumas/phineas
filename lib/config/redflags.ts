// Medical warning signals. If one matches, the person is gently redirected to a
// professional instead of continuing. Rules from Adrien's questionnaire:
// PHQ-9 and C-SSRS (ruling out depression and suicide risk), and a difficulty
// that started suddenly or gets worse.
// `values` are option values from questionnaire.ts (lowercase, underscores).

import type { Answers } from "../types";
import { phq9Score, visibleQuestions } from "./questionnaire";

export interface RedFlag {
  id: string;
  // Shown to the user, written calmly.
  label: string;
  questionId?: string;
  values?: string[];
  test?: (a: Answers) => boolean;
  // Shows the suicide crisis line on the referral screen.
  crisis?: boolean;
}

const any = (a: Answers, ids: string[], value: string) => ids.some((id) => a[id] === value);

export const redFlags: RedFlag[] = [
  {
    id: "phq9_item9",
    questionId: "phq9_9",
    values: ["several_days", "more_than_half_the_days", "nearly_every_day"],
    label: "Thoughts of being better off dead or of self-harm",
    crisis: true,
  },
  {
    id: "cssrs",
    test: (a) => any(a, ["cssrs_2", "cssrs_3", "cssrs_4", "cssrs_5"], "yes") || a.cssrs_6b === "yes",
    label: "Recent thoughts of ending your life",
    crisis: true,
  },
  {
    id: "phq9_total",
    // 15 or more = moderately severe to severe depressive symptoms.
    test: (a) => phq9Score(a) >= 15,
    label: "A high level of low mood over the last two weeks",
  },
  {
    id: "sudden_onset",
    questionId: "diff_onset",
    values: ["suddenly"],
    label: "A difficulty that started suddenly",
  },
  {
    id: "worsening",
    questionId: "diff_course",
    values: ["getting_worse"],
    label: "A difficulty that is getting worse",
  },
];

export function detectRedFlags(all: Answers): RedFlag[] {
  // Only answers to questions still shown count (a hidden follow-up keeps its old value).
  const shown = new Set(visibleQuestions(all).map((q) => q.id));
  const answers: Answers = Object.fromEntries(Object.entries(all).filter(([id]) => shown.has(id)));
  return redFlags.filter((flag) => {
    if (flag.test) return flag.test(answers);
    if (!flag.questionId || !flag.values) return false;
    const a = answers[flag.questionId];
    if (Array.isArray(a)) return a.some((v) => flag.values!.includes(v));
    return typeof a === "string" && flag.values.includes(a);
  });
}
