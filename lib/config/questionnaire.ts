// Questionnaire content. Edit freely: order here = order on screen.
// Types: "single" (one choice), "multi" (several), "scale" (1-5, or 1-max), "text" (free text).
// Content: Adrien's questionnaire (« 1er questionnaire en ligne », 12/12/2026). `showIf` hides a question until it applies.

import type { Answers } from "../types";

export type QuestionType = "single" | "multi" | "scale" | "text";

export interface Option {
  value: string;
  label: string;
}

export interface Question {
  id: string;
  block: BlockId;
  type: QuestionType;
  title: string;
  subtitle?: string;
  options?: Option[];
  scale?: { minLabel: string; maxLabel: string; max?: number };
  placeholder?: string;
  optional?: boolean;
  showIf?: (a: Answers) => boolean;
}

export const blocks = {
  identity: "About you",
  history: "Medical history",
  health: "Mood",
  safety: "Safety",
  goal: "Your goal",
  quick: "Quick check-in",
} as const;

export type BlockId = keyof typeof blocks;

// Shown at the top of each page (one page = one block).
export const blockIntros: Record<BlockId, { title: string; text?: string }> = {
  identity: { title: "A few more details.", text: "They help us build your ideal path." },
  history: { title: "Your medical history.", text: "It helps us rule out other causes and adapt your tests." },
  health: {
    title: "How have you been feeling?",
    text: "Over the last 2 weeks, how often have you been bothered by the following? (PHQ-9)",
  },
  safety: {
    title: "A few sensitive questions.",
    text: "They are standard (C-SSRS, past month) and help us make sure this programme is right for you. Your answers stay private.",
  },
  goal: { title: "What brings you here?" },
  quick: { title: "A few questions to get to know you better.", text: "So we can personalise your cognitive path." },
};

const o = (...labels: string[]): Option[] =>
  labels.map((label) => ({ value: label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), label }));

const yes = (a: Answers, id: string) => a[id] === "yes";
const hasDifficulty = (a: Answers) => a.goal_type === "i_have_a_difficulty_i_want_to_understand";

// PHQ-9 (Patient Health Questionnaire-9). Scored 0-3 per item, total 0-27.
export const phq9Options = o("Not at all", "Several days", "More than half the days", "Nearly every day");
const phq9Items = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself, or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading the newspaper or watching television",
  "Moving or speaking so slowly that other people could have noticed, or the opposite: being so fidgety or restless that you have been moving around a lot more than usual",
  "Thoughts that you would be better off dead, or of hurting yourself in some way",
];
export const phq9Ids = phq9Items.map((_, i) => `phq9_${i + 1}`);

const phq9: Question[] = phq9Items.map((title, i) => ({
  id: phq9Ids[i],
  block: "health",
  type: "single",
  title,
  options: phq9Options,
}));

// C-SSRS screener (Columbia Suicide Severity Rating Scale). Past month.
// Questions 3 to 5 only if YES to question 2.
const yn = o("Yes", "No");
const cssrs: Question[] = [
  { id: "cssrs_1", title: "In the past month, have you wished you were dead, or wished you could go to sleep and not wake up?" },
  { id: "cssrs_2", title: "In the past month, have you actually had any thoughts of killing yourself?" },
  { id: "cssrs_3", title: "Have you been thinking about how you might do this?", showIf: (a: Answers) => yes(a, "cssrs_2") },
  { id: "cssrs_4", title: "Have you had these thoughts and had some intention of acting on them?", showIf: (a: Answers) => yes(a, "cssrs_2") },
  {
    id: "cssrs_5",
    title: "Have you started to work out, or worked out, the details of how to do it? Do you intend to carry out this plan?",
    showIf: (a: Answers) => yes(a, "cssrs_2"),
  },
  { id: "cssrs_6", title: "Have you ever done anything, started to do anything, or prepared to do anything to end your life?" },
  { id: "cssrs_6b", title: "Was it within the past 3 months?", showIf: (a: Answers) => yes(a, "cssrs_6") },
].map((q) => ({
  ...q,
  block: "safety" as const,
  type: "single" as const,
  options: yn,
}));

export const questions: Question[] = [
  // 1. Identity and medical history
  { id: "last_name", block: "identity", type: "text", title: "What is your last name?", placeholder: "Martin" },
  { id: "first_name", block: "identity", type: "text", title: "And your first name?", placeholder: "Thomas" },
  { id: "age", block: "identity", type: "text", title: "How old are you?", placeholder: "46" },
  {
    id: "history_personal",
    block: "history",
    type: "multi",
    title: "Any personal medical history?",
    subtitle: "Select all that apply.",
    options: o("Neurological", "Psychiatric", "Cardiological", "Pulmonary", "None"),
  },
  {
    id: "history_personal_details",
    block: "history",
    type: "text",
    title: "Tell us a bit more.",
    subtitle: "What, and when. A few words are enough.",
    placeholder: "e.g. migraines since 2015",
    optional: true,
    showIf: (a) => Array.isArray(a.history_personal) && a.history_personal.some((v) => v !== "none"),
  },
  {
    id: "history_family",
    block: "history",
    type: "multi",
    title: "Any medical history in your close family?",
    subtitle: "Parents, brothers and sisters.",
    options: o(
      "Alzheimer's disease or other dementia",
      "Stroke",
      "Parkinson's disease",
      "Psychiatric conditions",
      "Heart disease",
      "Other neurological condition",
      "Other cardiovascular condition",
      "Other",
      "None",
    ),
  },
  {
    id: "history_family_details",
    block: "history",
    type: "text",
    title: "Which one, and who?",
    subtitle: "A few words are enough.",
    placeholder: "e.g. epilepsy, my father",
    optional: true,
    showIf: (a) => Array.isArray(a.history_family) && a.history_family.some((v) => String(v).startsWith("other")),
  },
  {
    id: "treatments",
    block: "history",
    type: "text",
    title: "Are you currently taking any treatment?",
    placeholder: "Name and dose, or « none »",
  },
  // Ruling out other causes: PHQ-9 and C-SSRS (see redflags.ts)
  ...phq9,
  ...cssrs,
  // 2. Goal
  {
    id: "goal_type",
    block: "goal",
    type: "single",
    title: "What brings you to Phineas?",
    options: o("Peak performance: I feel fine and want to optimise", "I have a difficulty I want to understand"),
  },
  {
    id: "diff_domain",
    block: "goal",
    type: "multi",
    title: "In which area?",
    subtitle: "Select all that apply.",
    options: o("Attention", "Memory", "Slowness", "Organisation"),
    showIf: hasDifficulty,
  },
  {
    id: "diff_since",
    block: "goal",
    type: "single",
    title: "Since when?",
    options: o("Less than 3 months", "3 to 12 months", "More than a year"),
    showIf: hasDifficulty,
  },
  { id: "diff_onset", block: "goal", type: "single", title: "Did it start suddenly or gradually?", options: o("Suddenly", "Gradually"), showIf: hasDifficulty },
  { id: "diff_course", block: "goal", type: "single", title: "Is it stable, or getting worse?", options: o("Stable", "Getting worse"), showIf: hasDifficulty },
  {
    id: "diff_noticed",
    block: "goal",
    type: "single",
    title: "Have people around you noticed it?",
    options: o("No", "Yes"),
    showIf: hasDifficulty,
  },
  {
    id: "diff_work",
    block: "goal",
    type: "single",
    title: "Does it affect your work?",
    options: o("Not really", "Somewhat", "Yes, clearly"),
    showIf: hasDifficulty,
  },
  // 3. Quick check-in
  {
    id: "mood",
    block: "quick",
    type: "scale",
    title: "How is your mood right now?",
    scale: { minLabel: "Happy", maxLabel: "Sad or depressed", max: 7 },
  },
  {
    id: "anxiety",
    block: "quick",
    type: "scale",
    title: "And your anxiety level?",
    scale: { minLabel: "Relaxed", maxLabel: "Anxious", max: 7 },
  },
  {
    id: "food",
    block: "quick",
    type: "multi",
    title: "In the last 4 hours, have you had any of these?",
    subtitle: "Select all that apply. It helps us read your results in context.",
    options: o("Red meat", "Cheese", "Fries", "Cold cuts", "Sweets (cakes, chocolate, sodas)", "Caffeine", "None of these"),
  },
];

/** Questions that apply given the answers so far (conditional ones hidden). */
export function visibleQuestions(a: Answers): Question[] {
  return questions.filter((q) => !q.showIf || q.showIf(a));
}

/** PHQ-9 total, 0-27 (unanswered items count 0). */
export function phq9Score(a: Answers): number {
  return phq9Ids.reduce((sum, id) => {
    const i = phq9Options.findIndex((opt) => opt.value === a[id]);
    return sum + Math.max(0, i);
  }, 0);
}

/** Pages of the questionnaire: one per block that has at least one visible question. */
export function questionPages(a: Answers): { block: BlockId; questions: Question[] }[] {
  const visible = visibleQuestions(a);
  return (Object.keys(blocks) as BlockId[])
    .map((block) => ({ block, questions: visible.filter((q) => q.block === block) }))
    .filter((pg) => pg.questions.length > 0);
}
