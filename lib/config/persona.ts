// The Phineas AI agent: name, tone and scripted lines for the test session.
// Test-specific intros live in battery.ts (agentIntro).

export const agent = {
  name: "Phineas",
  role: "Your cognitive guide",
  greeting: [
    "Hello, I'm Phineas. I'll be with you for the whole session.",
    "There are no right or wrong answers today. We're taking a snapshot of how your mind works right now, nothing more.",
    "Your environment looks good: quiet, well lit. Whenever you're ready, we'll start.",
  ],
  betweenTests: ["Nicely done. Take a breath.", "Good. Let's keep going.", "That's one more. You're doing well."],
  closing: [
    "That's everything. Thank you for your focus.",
    "I'm putting your results together. You'll get your profile and your first recommendations within 48 hours.",
  ],
  // Compressed duration of each test in the demo, in seconds.
  demoTestSeconds: 6,
};

// Profile summary shown on the battery page ("What we understood").
// Each rule reads one answer and returns a short insight, or null.
import type { Answers } from "../types";

type Rule = (a: Answers) => string | null;

const rules: Rule[] = [
  (a) => (a.hours === "more_than_60" || a.hours === "50_to_60" ? "Long working weeks" : null),
  (a) => (a.meetings === "6_to_8" || a.meetings === "9_or_more" ? "Back-to-back meetings" : null),
  (a) => (a.travel === "every_week" || a.travel === "i_live_on_planes" ? "Frequent travel" : null),
  (a) =>
    a.sleep_hours === "less_than_5_h" || a.sleep_hours === "5_to_6_h"
      ? "Short nights"
      : typeof a.sleep_quality === "number" && a.sleep_quality <= 2
        ? "Sleep that doesn't restore"
        : null,
  (a) => (typeof a.stress_level === "number" && a.stress_level >= 4 ? "High stress lately" : null),
  (a) => (a.caffeine === "5_or_more" ? "Running on caffeine" : null),
  (a) => (a.energy_dip && a.energy_dip !== "it_stays_steady" ? `Energy drops ${labelDip(a.energy_dip as string)}` : null),
  (a) => (typeof a.memory === "number" && a.memory <= 3 ? "Names and details slip away" : null),
  (a) => (typeof a.focus === "number" && a.focus <= 3 ? "Focus is harder to hold" : null),
  (a) => (a.screen_hours === "more_than_12" || a.screen_hours === "10_to_12" ? "Very long screen days" : null),
  (a) => (a.sport === "4_times_or_more" || a.sport === "2_to_3_times_a_week" ? "Active, a real asset" : null),
];

function labelDip(v: string): string {
  return (
    { mid_morning: "mid-morning", right_after_lunch: "after lunch", late_afternoon: "late afternoon", evening: "in the evening" }[v] ?? ""
  );
}

export function buildInsights(answers: Answers): string[] {
  return rules.map((r) => r(answers)).filter((x): x is string => Boolean(x)).slice(0, 6);
}
