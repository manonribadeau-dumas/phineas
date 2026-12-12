// Mock results shown on /results. Replace with the real scoring engine later.
// Percentiles are against the reference group below (100 = best).

export const referenceGroup = "executives aged 35–50, tested in the morning";

// 1. Answer to the person's own question: first rule whose keywords match the goal wins.
export interface GoalAnswer {
  keywords: string[];
  headline: string;
  body: string[];
}

export const goalAnswers: GoalAnswer[] = [
  {
    keywords: ["focus", "attenti", "3pm", "afternoon", "concentr", "distract"],
    headline: "Your focus is fine. Your afternoons aren’t.",
    body: [
      "Your attention is strong for the first 4 to 5 minutes of a task, then drops faster than in your peer group. That’s the pattern behind the 3pm crash: not a lack of ability, but a battery that drains early.",
      "Three things feed it in your context: short nights (5–6 h), back-to-back meetings with no recovery, and caffeine late in the day. All three are adjustable.",
    ],
  },
  {
    keywords: ["name", "forget", "memory", "remember", "meeting"],
    headline: "You’re not forgetting. You’re not storing.",
    body: [
      "Your long-term memory is in the norm. What struggles is working memory under load: with 6 to 8 meetings a day, new names never get the few seconds they need to be encoded.",
      "That’s good news: it’s a habit and recovery issue, not a decline. Small encoding rituals and breaks between meetings make a measurable difference within weeks.",
    ],
  },
  {
    keywords: ["switch off", "sleep", "night", "stress", "tired"],
    headline: "Your brain is running a night shift.",
    body: [
      "Your inhibition scores are excellent, which is exactly why you can push through. But short, unrestorative nights show up in your processing speed and sustained attention.",
      "Protecting sleep is the single highest-return lever in your profile.",
    ],
  },
  {
    keywords: ["decision", "slower", "decide", "judgment"],
    headline: "Your decisions aren’t slower. Your switching is.",
    body: [
      "Your processing speed is in the norm. What costs you time is switching between contexts, which is the daily reality of a 60-hour week.",
      "Batching similar decisions and protecting transitions between topics will feel like getting time back.",
    ],
  },
];

export const defaultAnswer: GoalAnswer = {
  keywords: [],
  headline: "A sharp mind, under a heavy load.",
  body: [
    "Your overall profile is in the norm for your peer group, with two clear strengths and two areas that react to your current workload.",
    "Nothing here points to a decline. Everything points to recovery.",
  ],
};

export function answerFor(goal: string): GoalAnswer {
  const g = goal.toLowerCase();
  return goalAnswers.find((a) => a.keywords.some((k) => g.includes(k))) ?? defaultAnswer;
}

// 2. Cognitive profile: one score per ability (percentile vs reference group).
export const profile: Record<string, { percentile: number; summary: string }> = {
  attention: { percentile: 34, summary: "Strong start, drops after a few minutes." },
  working_memory: { percentile: 42, summary: "Fine at rest, saturates under load." },
  flexibility: { percentile: 71, summary: "You switch rules quickly and cleanly." },
  inhibition: { percentile: 84, summary: "Excellent control over automatic responses." },
  speed: { percentile: 58, summary: "In the norm, slightly slowed by fatigue." },
};

export const profileHeadline = "The controlled strategist";
export const profileText =
  "You hold back impulses and change course easily: classic leader strengths. Your limit today isn’t capacity, it’s endurance: attention and working memory give way first when the day gets long.";

// 3. Strengths and watch points.
export interface Point {
  title: string;
  percentile: number;
  text: string;
}
export const strengths: Point[] = [
  { title: "Self-control", percentile: 84, text: "You resist distractions and automatic answers better than most of your peers." },
  { title: "Mental agility", percentile: 71, text: "You switch between rules quickly, with very few errors after a change." },
  { title: "Long-term memory", percentile: 63, text: "What you have properly stored stays there. Your memory is not fading." },
];
export const watchPoints: Point[] = [
  { title: "Sustained attention", percentile: 34, text: "Strong for 4 to 5 minutes, then your reaction times become irregular." },
  { title: "Working memory under load", percentile: 42, text: "Fine at rest, saturates when several things arrive at once." },
  { title: "Speed when tired", percentile: 45, text: "In the norm in the morning, slower late in the day after short nights." },
];

// 4. Detailed results per test.
export interface TestResult {
  metric: string;
  you: string;
  norm: string;
  percentile: number;
  context: string;
}

export const testResults: Record<string, TestResult> = {
  cpt: {
    metric: "Missed targets, last 3 minutes",
    you: "11%",
    norm: "4–7%",
    percentile: 31,
    context: "First minutes in the top third, then a clear drop. Consistent with 5–6 h nights.",
  },
  selective: {
    metric: "Search time per grid",
    you: "1.9 s",
    norm: "1.6–2.1 s",
    percentile: 47,
    context: "In the norm. Your attention filters well; it’s holding it that costs you.",
  },
  nback: {
    metric: "Accuracy at 2-back",
    you: "71%",
    norm: "75–86%",
    percentile: 38,
    context: "Good at 1-back, drops at 2-back. Memory saturates under load, as in back-to-back meetings.",
  },
  span: {
    metric: "Longest sequence, backwards",
    you: "5 digits",
    norm: "4–6 digits",
    percentile: 52,
    context: "Storage capacity is intact. The issue is load, not size.",
  },
  switching: {
    metric: "Switch cost",
    you: "118 ms",
    norm: "140–220 ms",
    percentile: 73,
    context: "You lose very little time when the rule changes. A real asset for a heavy agenda.",
  },
  trails: {
    metric: "Time, alternating trail",
    you: "52 s",
    norm: "48–70 s",
    percentile: 66,
    context: "Fast and accurate, with no sequence errors.",
  },
  stroop: {
    metric: "Interference effect",
    you: "64 ms",
    norm: "90–150 ms",
    percentile: 86,
    context: "Very low interference: you override the automatic response easily.",
  },
  gonogo: {
    metric: "False alarms",
    you: "3%",
    norm: "5–12%",
    percentile: 81,
    context: "Few impulsive errors, even when going fast.",
  },
  symbols: {
    metric: "Correct matches in 90 s",
    you: "61",
    norm: "56–72",
    percentile: 55,
    context: "In the norm. Slightly slower in the second half of the test.",
  },
  reaction: {
    metric: "Median reaction time",
    you: "284 ms",
    norm: "250–300 ms",
    percentile: 49,
    context: "In the norm, with more variability than usual: another sign of tiredness.",
  },
};

// Context factors that weigh on the results (read from the questionnaire).
export const contextFactors = [
  { label: "Sleep", value: "5–6 h", effect: "Lowers sustained attention and speed" },
  { label: "Meetings", value: "6–8 a day", effect: "Saturates working memory" },
  { label: "Caffeine", value: "3–4 cups", effect: "Masks fatigue, disrupts sleep if after 2pm" },
  { label: "Exercise", value: "Once a week", effect: "Room to gain on attention and mood" },
];

// 5. Daily recommendations.
export const recommendations = [
  { when: "Morning", title: "Deep work before 11am", text: "Your attention peaks early. Block 90 minutes, notifications off, for your hardest task." },
  { when: "Between meetings", title: "Five minutes, no screen", text: "A short break between meetings lets working memory store what was said. Walk, breathe, write down 3 names." },
  { when: "After lunch", title: "Last coffee at 2pm", text: "Caffeine stays in your system for 5 to 6 hours. Moving it earlier protects tonight’s sleep, and tomorrow’s focus." },
  { when: "Late afternoon", title: "A 20-minute walk at 4pm", text: "Light exercise restores attention more than a coffee. Take your 1:1 calls walking." },
  { when: "Evening", title: "Phone out of the bedroom", text: "Two extra nights of 7 h a week is the biggest lever in your profile." },
  { when: "Weekly", title: "Two sessions of cardio", text: "Regular exercise is the best-documented protection for long-term brain health." },
];

// 5b. Tailored path: the next weeks, built from what we can work on.
export interface PlanStep {
  when: string;
  title: string;
  target: string;
  actions: string[];
  tracked: string;
}
export const tailoredPath: PlanStep[] = [
  {
    when: "Weeks 1–2",
    title: "Sleep first",
    target: "Speed when tired",
    actions: ["Two more nights of 7 h a week", "Last coffee before 2pm"],
    tracked: "Your watch, or a 30-second morning voice note",
  },
  {
    when: "Weeks 3–4",
    title: "Attention that lasts",
    target: "Sustained attention",
    actions: ["5-minute focus game each morning", "One 90-minute deep work block a day"],
    tracked: "Focus game scores in the app",
  },
  {
    when: "Weeks 5–6",
    title: "Memory under load",
    target: "Working memory under load",
    actions: ["5 minutes without a screen between meetings", "N-back training, 3 times a week"],
    tracked: "N-back level, week after week",
  },
  {
    when: "Month 6",
    title: "Your re-test",
    target: "All abilities",
    actions: ["Same battery, same conditions", "We compare and adjust the plan"],
    tracked: "Your new profile, next to this one",
  },
];

// 6. Subscription offer.
export const membership = {
  name: "Phineas Membership",
  price: 29,
  period: "month",
  pitch: "Turn this snapshot into a trajectory.",
  offer: "1 month free with your check-up",
  science:
    "With the membership, you benefit from the latest advances in neuroscience, turned into recommendations for your everyday life.",
  features: [
    "A 10-minute check-in every month, to track your curves",
    "Daily nudges based on your profile and your agenda",
    "Your wearables connected: sleep and recovery in context",
    "A full re-test every 6 months, included",
  ],
  cta: "Start my free month",
};
