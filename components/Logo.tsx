import { SPIRAL_PATH } from "@/lib/spiral";

// The four official variants.
// garnet: garnet mark, for white/cream backgrounds
// onGarnet: white mark on a garnet tile
// onBlack: garnet mark on a black tile
// black: black mark, for white backgrounds
export type LogoVariant = "garnet" | "onGarnet" | "onBlack" | "black";

const colors: Record<LogoVariant, { bg?: string; fg: string }> = {
  garnet: { fg: "#9B1B30" },
  onGarnet: { bg: "#9B1B30", fg: "#FFFCF5" },
  onBlack: { bg: "#111111", fg: "#9B1B30" },
  black: { fg: "#111111" },
};

export function LogoMark({
  variant = "garnet",
  size = 32,
  className = "",
  strokeWidth = 6.5,
}: {
  variant?: LogoVariant;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const c = colors[variant];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      {c.bg && <rect width="100" height="100" rx="22" fill={c.bg} />}
      <path
        d={SPIRAL_PATH}
        fill="none"
        stroke={c.fg}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={c.bg ? "translate(15 15) scale(0.7)" : undefined}
      />
    </svg>
  );
}

export default function Logo({ variant = "garnet", dark = false }: { variant?: LogoVariant; dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark variant={variant} size={28} />
      <span className={`font-display text-[22px] leading-none tracking-tight ${dark ? "text-cream" : "text-ink"}`}>Phineas</span>
    </span>
  );
}
