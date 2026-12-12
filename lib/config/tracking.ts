// Tracking app content (after the check-up): integrations, daily actions,
// journal prompts, training games and challenges, gamification rules.

// ---------- Integrations ----------
export interface Integration {
  id: string;
  name: string;
  kind: "calendar" | "wearable" | "context";
  description: string;
  // Sub-options shown once connected (like the calendars of an account).
  options?: string[];
}

export const integrations: Integration[] = [
  {
    id: "google_calendar",
    name: "Google Calendar",
    kind: "calendar",
    description: "We read your meeting load to place your actions at the right time. Never the content.",
    options: ["Work", "Personal", "Week numbers"],
  },
  {
    id: "apple_calendar",
    name: "Apple Calendar",
    kind: "calendar",
    description: "Same as Google: free and busy times only.",
    options: ["Calendar", "Home"],
  },
  { id: "oura", name: "Oura", kind: "wearable", description: "Sleep, readiness and heart-rate variability." },
  { id: "whoop", name: "WHOOP", kind: "wearable", description: "Recovery, strain and sleep." },
  { id: "apple_health", name: "Apple Health", kind: "wearable", description: "Steps, workouts and sleep from your iPhone and Watch." },
  { id: "garmin", name: "Garmin", kind: "wearable", description: "Activity, stress and sleep." },
  { id: "weather", name: "Weather", kind: "context", description: "Daylight and weather, to read your energy in context." },
];

// ---------- Daily actions (max 3 a day) ----------
export interface DailyAction {
  id: string;
  title: string;
  ability: string; // ability id from battery.ts, or "lifestyle"
  why: string; // shown when the person opens the action
  effect: string; // short measurable effect
  points: number;
  href?: string; // optional link (e.g. a game)
}

export const actionPool: DailyAction[] = [
  {
    id: "sport_week",
    title: "Plan a workout this week",
    ability: "attention",
    why: "Cardio increases blood flow to the prefrontal cortex. Two sessions a week are linked to better sustained attention within a month.",
    effect: "+ attention, better sleep",
    points: 20,
  },
  {
    id: "read_focus",
    title: "Read one article without interruption",
    ability: "attention",
    why: "Your attention drops after 4–5 minutes. Reading 15 minutes in one go, phone away, trains exactly that endurance.",
    effect: "+ sustained attention",
    points: 15,
  },
  {
    id: "train_flex",
    title: "Train your flexibility (4 min)",
    ability: "flexibility",
    why: "A short switching game keeps your strongest asset sharp, and warms you up before a dense afternoon.",
    effect: "+ cognitive flexibility",
    points: 15,
    href: "/train/switch",
  },
  {
    id: "names",
    title: "Write down 3 names after your next meeting",
    ability: "working_memory",
    why: "Names get lost because they’re never encoded. Writing them down within 5 minutes moves them to long-term memory.",
    effect: "+ memory under load",
    points: 10,
  },
  {
    id: "coffee",
    title: "Last coffee before 2pm",
    ability: "lifestyle",
    why: "Caffeine stays 5 to 6 hours in your system. Moving it earlier protects tonight’s deep sleep, and tomorrow’s focus.",
    effect: "+ sleep quality",
    points: 10,
  },
  {
    id: "walk",
    title: "Take a 1:1 call walking",
    ability: "lifestyle",
    why: "Light movement restores attention better than a coffee, especially in the late afternoon dip.",
    effect: "+ afternoon energy",
    points: 10,
  },
  {
    id: "nback",
    title: "Play 2-Back once (3 min)",
    ability: "working_memory",
    why: "Your working memory saturates under load. Short, regular training at the edge of your level is what moves it.",
    effect: "+ working memory",
    points: 15,
    href: "/train/nback",
  },
];

// Picks 3 actions for a date: the same 3 all day, different each day.
export function actionsFor(dateKey: string): DailyAction[] {
  const seed = dateKey.split("-").reduce((s, n) => s * 31 + Number(n), 7);
  const pool = [...actionPool];
  const out: DailyAction[] = [];
  let x = seed;
  while (out.length < 3) {
    x = (x * 1103515245 + 12345) % 2147483648;
    out.push(pool.splice(x % pool.length, 1)[0]);
  }
  return out;
}

// ---------- Journal ----------
export const journalPrompts = [
  "How did you sleep?",
  "Did you move today?",
  "Did you get outside?",
  "What did you eat?",
  "Mood and energy?",
  "Feeling unwell?",
];

export const dictationDemo =
  "Slept about 6 hours, woke up once. Went for a 30 minute run this morning and had lunch outside in the sun. Salad and fish at lunch, too much coffee. Energy was good until 4pm, then a dip. Mood pretty good overall, a bit stressed before the board meeting.";

// ---------- Training ----------
export interface Game {
  id: string;
  name: string;
  ability: string; // ability id from battery.ts
  minutes: number;
  description: string;
  engine: "reaction" | "gonogo" | "nback" | "switch" | "focus";
  unit: string; // how the score reads
  higherIsBetter: boolean;
}

export const games: Game[] = [
  { id: "nback", name: "2-Back", ability: "working_memory", minutes: 3, engine: "nback", unit: "% correct", higherIsBetter: true, description: "Tap when the square matches the one two steps back." },
  { id: "focus", name: "Focus Hunt", ability: "attention", minutes: 3, engine: "focus", unit: "% hits", higherIsBetter: true, description: "Letters stream by. Catch every X, ignore the rest." },
  { id: "switch", name: "Rule Switch", ability: "flexibility", minutes: 3, engine: "switch", unit: "% correct", higherIsBetter: true, description: "Odd or even? High or low? The rule changes without warning." },
  { id: "hold", name: "Hold Back", ability: "inhibition", minutes: 2, engine: "gonogo", unit: "% correct", higherIsBetter: true, description: "Tap every ring. Stay still on the filled circle." },
  { id: "reflex", name: "Reflex", ability: "speed", minutes: 1, engine: "reaction", unit: "ms", higherIsBetter: false, description: "Tap the moment the circle appears." },
];

// Abilities to train first, from the cognitive profile (lowest percentile first).
export const priorityAbilities = ["attention", "working_memory"];

export interface Challenge {
  id: string;
  name: string;
  ability: string;
  duration: string;
  description: string;
  points: number;
}

export const challenges: Challenge[] = [
  { id: "read100", name: "Read 100 pages without stopping", ability: "attention", duration: "~2 h", description: "Phone in another room. One book, no breaks.", points: 60 },
  { id: "deepwork", name: "One hour of deep work", ability: "attention", duration: "1 h", description: "One task, notifications off, door closed.", points: 40 },
  { id: "names5", name: "Learn 5 names at your next event", ability: "working_memory", duration: "1 evening", description: "Repeat each name once, write them down after.", points: 30 },
  { id: "noscreen", name: "No screen after 10pm, 3 nights", ability: "lifestyle", duration: "3 days", description: "Your sleep is the biggest lever in your profile.", points: 50 },
];

// ---------- Gamification ----------
export const points = { journal: 20, game: 10 };
export const levels = [
  { name: "Curious", min: 0 },
  { name: "Attentive", min: 150 },
  { name: "Sharp", min: 400 },
  { name: "Clear-minded", min: 800 },
  { name: "Master of mind", min: 1500 },
];

export function levelFor(p: number) {
  const i = levels.findLastIndex((l) => p >= l.min);
  const next = levels[i + 1];
  return { ...levels[i], index: i, next, progress: next ? (p - levels[i].min) / (next.min - levels[i].min) : 1 };
}
