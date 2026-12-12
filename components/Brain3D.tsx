"use client";

import { useEffect, useRef } from "react";

// Rotating brain made of particles (canvas 2D, no 3D library).
// Symbolic only: points are not linked to real brain regions.
type P = { x: number; y: number; z: number; hot: boolean };

function buildBrain(n: number): P[] {
  const pts: P[] = [];
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  while (pts.length < n) {
    // Random direction on a sphere.
    const u = rand() * 2 - 1;
    const t = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    let x = s * Math.cos(t);
    let y = u;
    let z = s * Math.sin(t);
    const cerebellum = rand() < 0.12;
    if (cerebellum) {
      x = x * 0.42 - 0.78;
      y = y * 0.26 - 0.52;
      z = z * 0.62;
    } else {
      // Cerebrum: long front-back, flatter underneath, gyri as surface noise.
      const gyri = 1 + 0.06 * Math.sin(9 * x + 3 * z) * Math.sin(7 * y + 5 * x);
      x *= 1.25 * gyri;
      y = (y > 0 ? y * 0.85 : y * 0.55) * gyri;
      z *= 0.95 * gyri;
      // Groove between the two hemispheres, on top.
      if (Math.abs(z) < 0.08 && y > 0.3) y -= 0.12;
      // Temporal lobe bulge.
      if (y < -0.1 && x > -0.4 && x < 0.6) y -= 0.08;
    }
    // Some points inside, for depth.
    const k = rand() < 0.2 ? 0.55 + rand() * 0.4 : 1;
    pts.push({ x: x * k, y: y * k, z: z * k, hot: rand() < 0.09 });
  }
  return pts;
}

export default function Brain3D({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pts = buildBrain(2600);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let angle = 0.6;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const scale = Math.min(w, h) * 0.42;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const tilt = 0.22;
      for (const p of pts) {
        const x = p.x * cos - p.z * sin;
        const z = p.x * sin + p.z * cos;
        const y = p.y * Math.cos(tilt) - z * Math.sin(tilt);
        const zz = p.y * Math.sin(tilt) + z * Math.cos(tilt);
        const persp = 3 / (3 + zz);
        const sx = w / 2 + x * scale * persp;
        const sy = h / 2 - y * scale * persp;
        const depth = (zz + 1.3) / 2.6; // 0 front, 1 back
        const alpha = 0.95 - depth * 0.7;
        ctx.fillStyle = p.hot ? `rgba(196, 40, 64, ${alpha})` : `rgba(255, 252, 245, ${alpha})`;
        const r = (p.hot ? 1.6 : 1.1) * persp;
        ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
      }
      if (!reduce) angle += 0.004;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className={`h-full w-full ${className}`} aria-label="Rotating brain illustration" role="img" />;
}
