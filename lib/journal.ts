// Mock journal engine: reads free text and extracts the day's facts.
// Replace with a real model later; the shape of JournalFacts can stay.

export interface JournalFacts {
  sleep?: number; // hours
  activity?: string; // e.g. "Run · 30 min"
  outside?: boolean;
  food?: string;
  mood?: number; // 1-5
  energy?: number; // 1-5
  sick?: boolean;
  caffeine?: string;
}

export interface JournalEntry {
  text: string;
  facts: JournalFacts;
}

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

export function parseJournal(raw: string): JournalFacts {
  const t = raw.toLowerCase();
  const f: JournalFacts = {};

  const sleep = t.match(/slept[^.\d]*?(\d+(?:[.,]\d)?)\s*(?:h|hours?)/) ?? t.match(/(\d+(?:[.,]\d)?)\s*(?:h|hours?)\s*(?:of\s*)?sleep/);
  if (sleep) f.sleep = Number(sleep[1].replace(",", "."));
  else if (has(t, ["slept badly", "bad night", "barely slept", "insomnia"])) f.sleep = 5;
  else if (has(t, ["slept well", "great night", "good night"])) f.sleep = 7.5;

  const sports: [string, string][] = [
    ["run", "Run"], ["jog", "Run"], ["gym", "Gym"], ["swim", "Swim"], ["bike", "Bike"], ["cycl", "Bike"],
    ["yoga", "Yoga"], ["tennis", "Tennis"], ["padel", "Padel"], ["walk", "Walk"], ["workout", "Workout"],
  ];
  const sport = sports.find(([k]) => t.includes(k));
  if (sport) {
    const min = t.match(/(\d+)\s*(?:min|minutes?)/);
    f.activity = min ? `${sport[1]} · ${min[1]} min` : sport[1];
  } else if (has(t, ["no sport", "didn't move", "no exercise"])) f.activity = "None";

  if (has(t, ["outside", "outdoor", "in the sun", "park", "went out"])) f.outside = true;
  else if (has(t, ["stayed in", "didn't go out", "inside all day"])) f.outside = false;

  const foods = ["salad", "fish", "pasta", "burger", "pizza", "vegetables", "sushi", "sandwich", "chicken", "rice", "soup"];
  const eaten = foods.filter((w) => t.includes(w));
  if (eaten.length) f.food = eaten.map((w) => w[0].toUpperCase() + w.slice(1)).join(", ");

  const caf = t.match(/(\d+)\s*coffees?/);
  if (caf) f.caffeine = `${caf[1]} coffees`;
  else if (has(t, ["too much coffee", "lots of coffee"])) f.caffeine = "High";

  f.mood = has(t, ["great mood", "very happy", "excellent"]) ? 5
    : has(t, ["mood pretty good", "good mood", "happy", "mood good"]) ? 4
    : has(t, ["stressed", "anxious", "irritable", "low mood", "sad"]) ? 2
    : undefined;
  if (f.mood === 4 && has(t, ["stressed", "anxious"])) f.mood = 3;

  f.energy = has(t, ["exhausted", "drained", "no energy"]) ? 1
    : has(t, ["dip", "tired", "crash"]) ? 3
    : has(t, ["energy was good", "energetic", "full of energy"]) ? 4
    : undefined;

  if (has(t, ["sick", "cold", "flu", "fever", "headache", "migraine"])) f.sick = true;
  else if (t.trim().length > 60) f.sick = false; // a real entry with no sign of illness

  return f;
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// 30 days of demo history so the dashboard has something to show.
export interface DayPoint {
  date: string;
  sleep: number;
  energy: number;
  mood: number;
  active: boolean;
  focus: number; // training score 0-100
}

export function demoHistory(days = 30, end = new Date()): DayPoint[] {
  const out: DayPoint[] = [];
  let x = 42;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  for (let i = days - 1; i >= 1; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const trend = (days - i) / days; // slow improvement over the month
    const sleep = Math.round((5.3 + trend * 1.2 + rnd() * 1.3) * 10) / 10;
    out.push({
      date: todayKey(d),
      sleep,
      energy: Math.max(1, Math.min(5, Math.round(2 + trend * 1.5 + (sleep - 6) * 0.6 + rnd()))),
      mood: Math.max(1, Math.min(5, Math.round(2.6 + trend + rnd() * 1.4))),
      active: rnd() < 0.25 + trend * 0.3,
      focus: Math.round(48 + trend * 18 + rnd() * 8),
    });
  }
  return out;
}
