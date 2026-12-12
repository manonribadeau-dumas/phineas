// Mock content: landing copy, demo answers, booking slots.

import type { Answers } from "../types";

export const brand = {
  name: "Phineas",
  baseline: "Know your brain, and make the most of it.",
};

export const landing = {
  title: "Know your mind.\nKeep it sharp.",
  subtitle: "A personal cognitive check-up for leaders. Built for prevention, guided by AI, done from home.",
  placeholder: "What do you want to know about your brain?",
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
  role: "founder_or_ceo",
  hours: "more_than_60",
  meetings: "6_to_8",
  travel: "every_week",
  sleep_hours: "5_to_6_h",
  sleep_quality: 2,
  stress_level: 4,
  stress_sources: ["deadlines", "big_decisions", "travel"],
  caffeine: "3_to_4",
  alcohol: "4_to_7",
  sport: "once_a_week",
  sport_types: ["running"],
  screen_hours: "10_to_12",
  phone_bed: "every_night_last_thing",
  focus: 2,
  memory: 3,
  flexibility: 4,
  energy_dip: "late_afternoon",
  moment: "I came out of a board meeting and could not remember the third decision we took.",
  goals: ["focus", "memory", "energy"],
  success: "Getting through a full afternoon of deep work without a crash.",
  wearables: ["apple_watch", "oura_ring"],
  hc_headaches: "no",
  hc_memory_gaps: "once_or_twice",
  hc_behaviour: "no",
  hc_head_injury: "no",
  hc_other: ["none_of_these"],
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
