"use client";

import { motion } from "framer-motion";
import { LogoMark } from "./Logo";

// Phineas on screen: the spiral, breathing slowly; rings pulse while it speaks.
export default function AgentAvatar({ speaking, size = 180 }: { speaking: boolean; size?: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size * 1.9, height: size * 1.9 }}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute rounded-full border border-garnet/40"
          style={{ width: size, height: size }}
          animate={speaking ? { scale: [1, 1.85], opacity: [0.55, 0] } : { scale: 1, opacity: 0 }}
          transition={speaking ? { repeat: Infinity, duration: 2.4, delay: i * 0.8, ease: "easeOut" } : { duration: 0.6 }}
        />
      ))}
      <motion.div
        className="relative flex items-center justify-center rounded-full bg-cream/[0.04]"
        style={{ width: size, height: size }}
        animate={{ scale: speaking ? [1, 1.04, 1] : [1, 1.015, 1] }}
        transition={{ repeat: Infinity, duration: speaking ? 0.9 : 4, ease: "easeInOut" }}
      >
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: speaking ? 10 : 24, ease: "linear" }}>
          <LogoMark size={size * 0.62} strokeWidth={5} />
        </motion.div>
      </motion.div>
    </div>
  );
}
