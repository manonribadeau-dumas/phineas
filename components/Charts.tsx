"use client";

import { motion } from "framer-motion";

const W = 600;

// Bars, one per day; the last one (today) in garnet. Optional target line.
export function Bars({ values, max, target, labels }: { values: number[]; max: number; target?: number; labels?: [string, string] }) {
  const H = 150;
  const bw = W / values.length;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" preserveAspectRatio="none">
        {target !== undefined && (
          <line x1={0} x2={W} y1={H - (target / max) * H} y2={H - (target / max) * H} stroke="#111" strokeOpacity={0.35} strokeDasharray="4 5" />
        )}
        {values.map((v, i) => {
          const h = Math.max(2, (v / max) * H);
          const last = i === values.length - 1;
          return (
            <motion.rect
              key={i}
              x={i * bw + bw * 0.18}
              width={bw * 0.64}
              rx={Math.min(4, bw * 0.3)}
              initial={{ y: H, height: 0 }}
              animate={{ y: H - h, height: h }}
              transition={{ duration: 0.7, delay: i * 0.012, ease: [0.22, 1, 0.36, 1] }}
              fill={last ? "#9B1B30" : "#111"}
              fillOpacity={last ? 1 : 0.8}
            />
          );
        })}
      </svg>
      {labels && (
        <div className="mt-2 flex justify-between text-[11px] text-ink/40">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </div>
      )}
    </div>
  );
}

// One or two smoothed lines on a 1-5 (or custom) scale.
export function Lines({
  series,
  min,
  max,
  labels,
}: {
  series: { values: number[]; dashed?: boolean; accent?: boolean }[];
  min: number;
  max: number;
  labels?: [string, string];
}) {
  const H = 150;
  const path = (vals: number[]) => {
    const step = W / (vals.length - 1);
    const pts = vals.map((v, i) => [i * step, H - 8 - ((v - min) / (max - min)) * (H - 16)]);
    return pts.reduce((d, [x, y], i) => {
      if (!i) return `M${x},${y}`;
      const [px, py] = pts[i - 1];
      const cx = (px + x) / 2;
      return `${d} C${cx},${py} ${cx},${y} ${x},${y}`;
    }, "");
  };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke="#111" strokeOpacity={0.05} />
        ))}
        {series.map((s, i) => (
          <motion.path
            key={i}
            d={path(s.values)}
            fill="none"
            stroke={s.accent ? "#9B1B30" : "#111"}
            strokeOpacity={s.dashed ? 0.45 : 1}
            strokeWidth={2}
            strokeDasharray={s.dashed ? "5 5" : undefined}
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </svg>
      {labels && (
        <div className="mt-2 flex justify-between text-[11px] text-ink/40">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </div>
      )}
    </div>
  );
}

// Dots, one per day: filled when active.
export function Dots({ values }: { values: boolean[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((v, i) => (
        <span
          key={i}
          className={`h-5 w-5 rounded-full ${v ? (i === values.length - 1 ? "bg-garnet" : "bg-ink") : "border border-ink/15"}`}
        />
      ))}
    </div>
  );
}

// Scatter: one dot per day (x = lifestyle, y = game score), with a least-squares trend line.
export function Scatter({
  points,
  xMin,
  xMax,
  xLabel,
  yLabel,
}: {
  points: { x: number; y: number }[];
  xMin: number;
  xMax: number;
  xLabel: [string, string];
  yLabel: string;
}) {
  const H = 170;
  const pad = 10;
  const ys = points.map((p) => p.y);
  const yMin = Math.min(...ys) - 6;
  const yMax = Math.max(...ys) + 6;
  const px = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (W - pad * 2);
  const py = (y: number) => H - pad - ((y - yMin) / (yMax - yMin)) * (H - pad * 2);
  const mx = points.reduce((s, p) => s + p.x, 0) / points.length;
  const my = points.reduce((s, p) => s + p.y, 0) / points.length;
  const den = points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  const slope = den ? points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / den : 0;
  const at = (x: number) => my + slope * (x - mx);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
        <motion.line
          x1={px(xMin)}
          x2={px(xMax)}
          y1={py(at(xMin))}
          y2={py(at(xMax))}
          stroke="#9B1B30"
          strokeWidth={3}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay: 0.3 }}
        />
        {points.map((p, i) => (
          <motion.circle
            key={i}
            cx={px(p.x)}
            cy={py(p.y)}
            r={7}
            fill="#111"
            fillOpacity={0.75}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.02 }}
          />
        ))}
      </svg>
      <div className="mt-2 flex justify-between text-[11px] text-ink/40">
        <span>{xLabel[0]}</span>
        <span>{yLabel}</span>
        <span>{xLabel[1]}</span>
      </div>
    </div>
  );
}

// Two bars side by side: average score on "good" days vs the other days.
export function Compare({ high, low, labels }: { high: number; low: number; labels: [string, string] }) {
  const max = Math.max(high, low, 1);
  return (
    <div className="flex h-[170px] items-end justify-center gap-10">
      {[
        { v: high, l: labels[0], accent: true },
        { v: low, l: labels[1], accent: false },
      ].map((b) => (
        <div key={b.l} className="flex w-24 flex-col items-center gap-2">
          <span className="font-display text-[22px] leading-none">{b.v}</span>
          <motion.div
            className={`w-full rounded-[14px] ${b.accent ? "bg-garnet" : "bg-ink/15"}`}
            initial={{ height: 0 }}
            animate={{ height: (b.v / max) * 110 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
          <span className="text-center text-[12px] text-ink/50">{b.l}</span>
        </div>
      ))}
    </div>
  );
}
