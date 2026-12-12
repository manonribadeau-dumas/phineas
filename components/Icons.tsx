// Rounded icon set for the tracking app: soft shapes, round caps and joins.
// Each icon is drawn on a 24×24 grid; `filled` shows the active (tab) state.

type IconProps = { size?: number; filled?: boolean; className?: string };

function Svg({ size = 24, className, children }: { size?: number; className?: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function HomeIcon({ size, filled, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <path
        d="M4 11.2c0-.9.4-1.7 1.1-2.2l5.4-4.3a2.4 2.4 0 013 0l5.4 4.3c.7.5 1.1 1.3 1.1 2.2V18a2.5 2.5 0 01-2.5 2.5h-11A2.5 2.5 0 014 18v-6.8z"
        fill={filled ? "currentColor" : "none"}
      />
      <path d="M9.5 16.5h5" stroke={filled ? "var(--color-cream)" : "currentColor"} />
    </Svg>
  );
}

export function JournalIcon({ size, filled, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="4.5" y="3.5" width="15" height="17" rx="4" fill={filled ? "currentColor" : "none"} />
      <path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" stroke={filled ? "var(--color-cream)" : "currentColor"} />
    </Svg>
  );
}

export function TrainIcon({ size, filled, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <circle cx="12" cy="12" r="8.5" fill={filled ? "currentColor" : "none"} />
      <circle cx="12" cy="12" r="4.5" stroke={filled ? "var(--color-cream)" : "currentColor"} />
      <circle cx="12" cy="12" r="1.2" fill={filled ? "var(--color-cream)" : "currentColor"} stroke="none" />
    </Svg>
  );
}

export function CalendarIcon({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="4.5" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
      <circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function MoonIcon({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <path d="M19.5 14.2A7.8 7.8 0 019.8 4.5a7.8 7.8 0 109.7 9.7z" />
      <circle cx="16.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function BookIcon({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <path d="M12 6.5c-1.8-1.5-4.3-2-7-1.7a1 1 0 00-.9 1V17a1 1 0 001.1 1c2.5-.2 4.9.3 6.8 1.7 1.9-1.4 4.3-1.9 6.8-1.7a1 1 0 001.1-1V5.8a1 1 0 00-.9-1c-2.7-.3-5.2.2-7 1.7z" />
      <path d="M12 6.5v13" />
    </Svg>
  );
}

export function FlameIcon({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <path
        d="M12 21c-3.6 0-6.5-2.6-6.5-6.2 0-2.9 1.9-4.8 3.4-6.4.6.9 1.3 1.6 2.1 2 .1-2.6 1.3-5 3.5-6.9.5 2.2 1.6 3.7 2.8 5.1 1.2 1.5 2.2 3 2.2 5.4C19.5 18.3 16 21 12 21z"
        fill="currentColor"
      />
    </Svg>
  );
}

export const actionIcons = { calendar: CalendarIcon, moon: MoonIcon, book: BookIcon };
export type ActionIcon = keyof typeof actionIcons;
