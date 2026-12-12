import type { Correlation } from "./config/tracking";
import type { DayPoint } from "./journal";

export interface CorrelationResult {
  points: { x: number; y: number }[]; // lifestyle value, game score
  n: number; // games recorded (history + played in the app)
  r: number; // Pearson correlation
  high: number; // mean score on "good" days
  low: number; // mean score on the other days
  lift: number; // % difference high vs low
  strength: "strong" | "moderate" | "weak";
  ready: boolean;
}

const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

function pearson(xs: number[], ys: number[]): number {
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let dx = 0;
  let dy = 0;
  xs.forEach((x, i) => {
    num += (x - mx) * (ys[i] - my);
    dx += (x - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  });
  return dx && dy ? num / Math.sqrt(dx * dy) : 0;
}

// Computed on the (demo) history: every day the game was played gives one point.
export function correlate(c: Correlation, history: DayPoint[], extraPlays = 0): CorrelationResult {
  const days = history.filter((d) => d.games[c.game] !== undefined);
  const x = (d: DayPoint) => (c.lifestyle === "sleep" ? d.sleep : d[c.lifestyle] ? 1 : 0);
  const good = (d: DayPoint) => (c.lifestyle === "sleep" ? d.sleep >= 7 : Boolean(d[c.lifestyle]));
  const points = days.map((d) => ({ x: x(d), y: d.games[c.game]! }));
  const r = pearson(points.map((p) => p.x), points.map((p) => p.y));
  const high = mean(days.filter(good).map((d) => d.games[c.game]!));
  const low = mean(days.filter((d) => !good(d)).map((d) => d.games[c.game]!));
  const n = days.length + extraPlays;
  const a = Math.abs(r);
  return {
    points,
    n,
    r: Math.round(r * 100) / 100,
    high: Math.round(high),
    low: Math.round(low),
    lift: low ? Math.round(((high - low) / low) * 100) : 0,
    strength: a >= 0.5 ? "strong" : a >= 0.3 ? "moderate" : "weak",
    ready: n >= c.need,
  };
}
