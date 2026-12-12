// Cognitive battery: abilities, tests, durations, add-ons and prices.
// `recommendTests` is the mock engine: replace it with the real one later.

import type { Answers } from "../types";

export interface CognitiveTest {
  id: string;
  name: string;
  description: string;
  minutes: number;
  // What the Phineas agent says before the test.
  agentIntro: string;
}

export interface Ability {
  id: string;
  name: string;
  tagline: string;
  tests: CognitiveTest[];
}

// Questionnaire difficulty (diff_domain) -> ability it points to.
export const domainToAbility: Record<string, string> = {
  attention: "attention",
  memory: "working_memory",
  organisation: "flexibility",
  slowness: "speed",
};

export const abilities: Ability[] = [
  {
    id: "attention",
    name: "Attention",
    tagline: "Holding focus over time, and on what matters.",
    tests: [
      {
        id: "cpt",
        name: "Sustained attention",
        description: "Respond to rare targets in a steady stream.",
        minutes: 8,
        agentIntro:
          "First, attention. Letters will appear one by one. Press the space bar only when you see an X. It's long on purpose: we're measuring how your focus holds.",
      },
      {
        id: "selective",
        name: "Selective attention",
        description: "Find the right signal among distractors.",
        minutes: 6,
        agentIntro: "Now, find the odd one out. Shapes will appear in a grid. Click the one that differs as fast as you can.",
      },
    ],
  },
  {
    id: "working_memory",
    name: "Working memory",
    tagline: "Keeping information in mind while you use it.",
    tests: [
      {
        id: "nback",
        name: "N-back",
        description: "Spot when an item matches the one two steps back.",
        minutes: 7,
        agentIntro:
          "Working memory now. Squares will light up. Tell me when the position matches the one from two steps before. It gets demanding, and that's normal.",
      },
      {
        id: "span",
        name: "Digit span",
        description: "Repeat sequences of growing length, forwards and backwards.",
        minutes: 6,
        agentIntro: "Digits will appear one by one. Type them back in the same order. The sequence gets longer each time.",
      },
      {
        id: "words",
        name: "Word list",
        description: "Learn ten words, then recall as many as you can.",
        minutes: 5,
        agentIntro: "Ten words will appear for thirty seconds. Read them calmly. Then type all the ones you remember.",
      },
    ],
  },
  {
    id: "flexibility",
    name: "Cognitive flexibility",
    tagline: "Switching between rules and perspectives.",
    tests: [
      {
        id: "switching",
        name: "Task switching",
        description: "Alternate between two sorting rules.",
        minutes: 7,
        agentIntro: "Next, flexibility. Sometimes you'll sort by colour, sometimes by shape. The rule changes without warning.",
      },
      {
        id: "trails",
        name: "Trail making",
        description: "Connect numbers and letters in alternating order.",
        minutes: 5,
        agentIntro: "Connect the dots in order, alternating numbers and letters: 1, A, 2, B. Speed matters, but accuracy first.",
      },
    ],
  },
  {
    id: "inhibition",
    name: "Inhibition",
    tagline: "Stopping the automatic response when it's wrong.",
    tests: [
      {
        id: "stroop",
        name: "Stroop",
        description: "Name the ink colour, not the word.",
        minutes: 6,
        agentIntro: "Colour words will appear in different inks. Click the colour of the ink, not the word. Your brain will want to read: resist it.",
      },
      {
        id: "gonogo",
        name: "Go / No-Go",
        description: "Respond fast, but hold back on the stop signal.",
        minutes: 5,
        agentIntro: "Press as fast as you can on every circle, except when it's filled. Then, hold still.",
      },
    ],
  },
  {
    id: "speed",
    name: "Processing speed",
    tagline: "How quickly you take in and act on information.",
    tests: [
      {
        id: "symbols",
        name: "Symbol coding",
        description: "Match symbols to digits against the clock.",
        minutes: 5,
        agentIntro: "Last block. Match each symbol to its number using the key at the top. Ninety seconds, go as fast as feels natural.",
      },
      {
        id: "reaction",
        name: "Reaction time",
        description: "React to a signal as fast as possible.",
        minutes: 4,
        agentIntro: "Simple one to finish: click the moment the circle turns red. Five times.",
      },
    ],
  },
];

export const allTests: CognitiveTest[] = abilities.flatMap((a) => a.tests);

// Fixed part of the session: welcome, camera and environment check.
export const setupMinutes = 5;
export const minTotalMinutes = 20;
export const maxTotalMinutes = 90;

export const basePrice = 249; // euros, includes the session and the report

export interface AddOn {
  id: string;
  name: string;
  description: string;
  price: number;
  minutes: number;
}

// No paid add-on for now (EEG headset and eye-tracking removed on 12/12).
export const addOns: AddOn[] = [];

// Mock engine: picks tests from goals and self-reported difficulties.
export function recommendTests(answers: Answers): string[] {
  const domains = Array.isArray(answers.diff_domain) ? answers.diff_domain : [];
  const peak = answers.goal_type !== "i_have_a_difficulty_i_want_to_understand";
  const anxious = typeof answers.anxiety === "number" && answers.anxiety >= 5;
  const picked = new Set<string>(["cpt", "nback", "reaction"]);
  if (domains.includes("attention")) picked.add("selective");
  if (domains.includes("memory")) picked.add("span");
  if (domains.includes("memory") || peak) picked.add("words");
  if (domains.includes("organisation") || peak) picked.add("switching");
  if (anxious || peak) picked.add("stroop");
  if (domains.includes("slowness")) picked.add("symbols");
  // Every ability gets at least one test.
  for (const ability of abilities) {
    if (!ability.tests.some((t) => picked.has(t.id))) picked.add(ability.tests[0].id);
  }
  return [...picked];
}

export function totalMinutes(testIds: string[], addOnIds: string[]): number {
  const tests = allTests.filter((t) => testIds.includes(t.id)).reduce((s, t) => s + t.minutes, 0);
  const extras = addOns.filter((a) => addOnIds.includes(a.id)).reduce((s, a) => s + a.minutes, 0);
  return setupMinutes + tests + extras;
}

export function totalPrice(addOnIds: string[]): number {
  return basePrice + addOns.filter((a) => addOnIds.includes(a.id)).reduce((s, a) => s + a.price, 0);
}

export function formatMinutes(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r.toString().padStart(2, "0")}` : `${h} h`;
}
