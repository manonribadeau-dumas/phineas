"use client";

import { motion } from "framer-motion";

// Pentagon chart: the person (garnet) against the peer median (dashed, 50th percentile).
export default function Radar({ axes }: { axes: { label: string; value: number }[] }) {
  const size = 360;
  const c = size / 2;
  const r = 120;
  const n = axes.length;
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [c + Math.cos(a) * r * (v / 100), c + Math.sin(a) * r * (v / 100)] as const;
  };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).join(",")).join(" ");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-auto w-full max-w-[420px]">
      {[25, 50, 75, 100].map((g) => (
        <polygon key={g} points={poly(axes.map(() => g))} fill="none" stroke="#111" strokeOpacity={g === 100 ? 0.12 : 0.06} />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#111" strokeOpacity={0.06} />;
      })}
      <polygon points={poly(axes.map(() => 50))} fill="none" stroke="#111" strokeOpacity={0.45} strokeDasharray="3 4" />
      <motion.polygon
        points={poly(axes.map((a) => a.value))}
        fill="#9B1B30"
        fillOpacity={0.12}
        stroke="#9B1B30"
        strokeWidth={2}
        strokeLinejoin="round"
        initial={{ scale: 0.2, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: `${c}px ${c}px` }}
      />
      {axes.map((a, i) => {
        const [x, y] = pt(i, a.value);
        const [lx, ly] = pt(i, 128);
        return (
          <g key={a.label}>
            <circle cx={x} cy={y} r={4} fill="#9B1B30" />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="12" fill="#111" fillOpacity={0.7} fontFamily="var(--font-poppins)">
              {a.label}
            </text>
            <text x={lx} y={ly + 15} textAnchor="middle" dominantBaseline="middle" fontSize="12" fill="#9B1B30" fontFamily="var(--font-poppins)">
              {a.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
