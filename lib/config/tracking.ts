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
// Each one is sent as a notification: one concrete thing to do, and why,
// tied to the person's calendar, wearables or check-up profile.
export interface DailyAction {
  id: string;
  title: string;
  source: string; // what triggered it, shown under the title
  icon: "calendar" | "moon" | "book"; // rounded icon on the card
  ability: string; // ability id from battery.ts, or "lifestyle"
  why: string; // shown when the person opens the action
  effect: string; // short measurable effect
  points: number;
  href?: string; // optional link (e.g. a game)
}

// Demo persona: Thomas. Edit these three to change today's tips.
export const actionPool: DailyAction[] = [
  {
    id: "meetings_afternoon",
    icon: "calendar",
    title: "Reorganise next week's meetings",
    source: "From your calendar",
    ability: "attention",
    why: "You've booked your meetings on your best hours for focus, which is likely to hurt your productivity. Move them to the afternoon so your mornings stay free for focused work.",
    effect: "+ protected focus time",
    points: 20,
  },
  {
    id: "sleep_midnight",
    icon: "moon",
    title: "Be asleep before midnight tonight",
    source: "Conference tomorrow",
    ability: "working_memory",
    why: "You have a conference tomorrow where you'll meet a lot of people. To remember your conversations and everyone's names, make sure you're really asleep before midnight tonight.",
    effect: "+ memory for names and conversations",
    points: 20,
  },
  {
    id: "read_50",
    icon: "book",
    title: "Read 50 pages of a book without stopping",
    source: "From your check-up",
    ability: "attention",
    why: "To train your ability to stay focused on long tasks without getting distracted.",
    effect: "+ sustained attention",
    points: 15,
  },
];

// Today's 3 actions. In the demo they are always Thomas's three.
export function actionsFor(_dateKey: string): DailyAction[] {
  return actionPool.slice(0, 3);
}

// ---------- Correlations (journal dashboard) ----------
// Each pairs a lifestyle factor with an ability, measured by one mini-game.
// It shows once the game has been played `need` times.
export interface Correlation {
  id: string;
  lifestyle: "sleep" | "active" | "outside";
  lifestyleLabel: string;
  abilityLabel: string;
  game: string; // game id
  need: number; // games needed before we show it
  split: string; // how the days are grouped, e.g. "7 h of sleep or more"
  rest: string; // the other group
}

export const correlations: Correlation[] = [
  { id: "sleep_memory", lifestyle: "sleep", lifestyleLabel: "Sleep", abilityLabel: "Working memory", game: "nback", need: 10, split: "7 h of sleep or more", rest: "shorter nights" },
  { id: "activity_attention", lifestyle: "active", lifestyleLabel: "Activity", abilityLabel: "Attention", game: "focus", need: 8, split: "active days", rest: "rest days" },
  { id: "daylight_flexibility", lifestyle: "outside", lifestyleLabel: "Daylight", abilityLabel: "Flexibility", game: "switch", need: 7, split: "days outside", rest: "days indoors" },
];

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
