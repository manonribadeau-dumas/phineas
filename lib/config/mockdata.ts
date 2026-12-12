// Mock content: landing copy, demo answers, booking slots.

import type { Answers } from "../types";

export const brand = {
  name: "Phineas",
  baseline: "Know your brain, and make the most of it.",
};

export const landing = {
  title: "Know your mind.\nKeep it sharp.",
  subtitle: "A personal cognitive check-up for leaders. Built for prevention, guided by AI, done from home.",
  placeholder: "In one sentence: what would you most like to know about your brain?",
  examples: [
    "I lose focus after 3pm",
    "I forget names right after meetings",
    "I struggle to switch off at night",
    "Am I making slower decisions than before?",
  ],
  steps: [
    { title: "Tell us", text: "Share what you've noticed, in your own words." },
    { title: "Answer", text: "A 15-minute questionnaire on your work, sleep and habits." },
    { title: "Get tested", text: "A personalised battery, run from home with our AI guide." },
    { title: "Keep sharp", text: "Your profile, clear actions, and a follow-up over time." },
  ],
  trust: [
    { title: "Private by design", text: "Your data is encrypted, at rest and in transit. Only you can see it." },
    { title: "Never sold", text: "We don't sell, share or rent your data. Not to employers, not to insurers." },
    { title: "Not a medical device", text: "Phineas is a prevention tool. If something needs a doctor, we'll tell you." },
  ],
};

export const analysisSteps = [
  "Reading your answers",
  "Mapping your daily load",
  "Checking for medical signals",
  "Designing your battery",
];

export const demoGoal = "I lose focus after 3pm and I forget names right after meetings.";

// Used by "Autofill questionnaire" in the demo panel. No red flag triggered.
export const demoAnswers: Answers = {
  last_name: "Martin",
  first_name: "Thomas",
  age: "46",
  history_personal: ["none"],
  history_family: ["alzheimer_s_disease_or_other_dementia"],
  treatments: "None",
  phq9_1: "not_at_all",
  phq9_2: "several_days",
  phq9_3: "more_than_half_the_days",
  phq9_4: "more_than_half_the_days",
  phq9_5: "not_at_all",
  phq9_6: "not_at_all",
  phq9_7: "several_days",
  phq9_8: "not_at_all",
  phq9_9: "not_at_all",
  cssrs_1: "no",
  cssrs_2: "no",
  cssrs_6: "no",
  goal_type: "i_have_a_difficulty_i_want_to_understand",
  diff_domain: ["attention", "memory"],
  diff_since: "3_to_12_months",
  diff_onset: "gradually",
  diff_course: "stable",
  diff_noticed: "no",
  diff_work: "somewhat",
  mood: 3,
  anxiety: 5,
  food: ["cheese", "caffeine"],
};

export interface Slot {
  id: string;
  day: string; // e.g. "Mon"
  date: string; // e.g. "15 Dec"
  times: string[];
}

export function upcomingSlots(from = new Date()): Slot[] {
  const times = [
    ["08:00", "09:30", "12:30", "18:00", "19:30"],
    ["07:30", "12:00", "13:00", "18:30"],
    ["08:30", "10:00", "17:30", "19:00", "20:00"],
    ["07:00", "12:30", "18:00"],
    ["09:00", "11:00", "14:00", "16:30"],
  ];
  const out: Slot[] = [];
  const d = new Date(from);
  while (out.length < 5) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd === 0) continue;
    out.push({
      id: d.toISOString().slice(0, 10),
      day: d.toLocaleDateString("en-GB", { weekday: "short" }),
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      times: times[out.length],
    });
  }
  return out;
}
