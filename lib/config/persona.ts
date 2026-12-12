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

const has = (a: Answers, id: string, v: string) => Array.isArray(a[id]) && (a[id] as string[]).includes(v);
const often = (a: Answers, id: string) => a[id] === "more_than_half_the_days" || a[id] === "nearly_every_day";

const rules: Rule[] = [
  (a) => (a.goal_type === "i_have_a_difficulty_i_want_to_understand" ? null : "Here to optimise, no complaint"),
  (a) => (has(a, "diff_domain", "attention") ? "Attention is harder to hold" : null),
  (a) => (has(a, "diff_domain", "memory") ? "Memory slips lately" : null),
  (a) => (has(a, "diff_domain", "slowness") ? "Feeling slower than before" : null),
  (a) => (has(a, "diff_domain", "organisation") ? "Organisation takes more effort" : null),
  (a) => (often(a, "phq9_3") ? "Sleep that doesn't restore" : null),
  (a) => (often(a, "phq9_4") ? "Low energy most days" : null),
  (a) => (typeof a.anxiety === "number" && a.anxiety >= 5 ? "Anxious today" : null),
  (a) => (has(a, "food", "caffeine") ? "Caffeine in the last 4 hours" : null),
  (a) => (a.diff_work === "yes_clearly" ? "It shows at work" : null),
];

export function buildInsights(answers: Answers): string[] {
  return rules.map((r) => r(answers)).filter((x): x is string => Boolean(x)).slice(0, 6);
}

const domainWords: Record<string, string> = {
  attention: "attention",
  memory: "memory",
  slowness: "speed",
  organisation: "organisation",
};
const sinceWords: Record<string, string> = {
  less_than_3_months: "for a few weeks",
  "3_to_12_months": "for several months",
  more_than_a_year: "for more than a year",
};
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const oft = (a: Answers, id: string) => a[id] === "more_than_half_the_days" || a[id] === "nearly_every_day";

/** "What we understood": one short paragraph, what the person wants and what they need. */
export function buildSummary(a: Answers): string {
  const name = typeof a.first_name === "string" && a.first_name.trim() ? `${a.first_name.trim()}, you` : "You";
  const domains = (Array.isArray(a.diff_domain) ? a.diff_domain : []).map((d) => domainWords[d]).filter(Boolean);
  const context: string[] = [];
  if (oft(a, "phq9_3")) context.push("short nights");
  if (oft(a, "phq9_4")) context.push("low energy");
  if (typeof a.anxiety === "number" && a.anxiety >= 5) context.push("high anxiety");
  const load = context.length ? `, with ${list(context)} in the background` : "";

  if (a.goal_type === "i_have_a_difficulty_i_want_to_understand" && domains.length) {
    const since = sinceWords[a.diff_since as string] ?? "lately";
    return `${name} want to understand why your ${list(domains)} ${domains.length > 1 ? "have" : "has"} slipped ${since}${load}.`;
  }
  return `${name} want to get the best out of your mind${load}.`;
}
