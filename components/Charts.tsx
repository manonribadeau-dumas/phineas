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
