// Medical warning signals. If an answer matches one of `values`, the person is
// gently redirected to a professional instead of continuing.
// `values` are option values from questionnaire.ts (lowercase, underscores).

import type { Answers } from "../types";

export interface RedFlag {
  id: string;
  questionId: string;
  values: string[];
  // Shown to the user, written calmly.
  label: string;
}

export const redFlags: RedFlag[] = [
  {
    id: "headaches",
    questionId: "hc_headaches",
    values: ["yes_new_or_getting_worse"],
    label: "New or worsening headaches",
  },
  {
    id: "memory_gaps",
    questionId: "hc_memory_gaps",
    values: ["yes_several_times"],
    label: "Repeated, marked memory lapses",
  },
  {
    id: "behaviour",
    questionId: "hc_behaviour",
    values: ["yes"],
    label: "A change in behaviour noticed by people close to you",
  },
  {
    id: "head_injury",
    questionId: "hc_head_injury",
    values: ["yes"],
    label: "A recent head injury",
  },
  {
    id: "neuro",
    questionId: "hc_other",
    values: ["numbness_or_weakness_on_one_side", "trouble_finding_words", "sudden_vision_changes"],
    label: "Recent neurological symptoms",
  },
];

export function detectRedFlags(answers: Answers): RedFlag[] {
  return redFlags.filter((flag) => {
    const a = answers[flag.questionId];
    if (Array.isArray(a)) return a.some((v) => flag.values.includes(v));
    return typeof a === "string" && flag.values.includes(a);
  });
}
