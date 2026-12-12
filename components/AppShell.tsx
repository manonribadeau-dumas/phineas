"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { useStore } from "@/lib/store";

const tabs = [
  { href: "/home", label: "Home", icon: "M3 9.5L10 4l7 5.5V16a1 1 0 01-1 1h-3.5v-4.5h-5V17H4a1 1 0 01-1-1V9.5z" },
  { href: "/journal", label: "My journal", icon: "M5 3h8l3 3v11H5zM8 8h5M8 11h5M8 14h3" },
  { href: "/train", label: "Train", icon: "M4 10h2M14 10h2M6 7v6M14 7v6M8 10h4M2.5 8.5v3M17.5 8.5v3" },
];

export function displayName(email?: string): string {
  const raw = (email ?? "").split("@")[0];
  if (!raw || raw === "you") return "Thomas";
  const first = raw.split(/[._-]/)[0];
  return first[0].toUpperCase() + first.slice(1);
}

export function Avatar({ size = 36 }: { size?: number }) {
  const email = useStore((s) => s.user?.email);
  const name = displayName(email);
  return (
    <span
      className="flex items-center justify-center rounded-full bg-ink font-display text-cream"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-label="Profile"
    >
      {name[0]}
    </span>
  );
}

// Layout of the tracking app: top bar on desktop, tab bar at the bottom on phones.
export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const active = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <header className="sticky top-0 z-30 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4 md:px-10">
          {/* The logo goes back to the main site, like everywhere else. */}
          <Link href="/" title="Back to the Phineas website">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 rounded-full border border-ink/[0.08] p-1 md:flex">
            {tabs.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className={`rounded-full px-5 py-2 text-[14px] transition-colors ${
                  active(t.href) ? "bg-ink text-cream" : "text-ink/55 hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-5">
            <Link href="/" className="hidden items-center gap-1.5 text-[13px] text-ink/50 hover:text-ink md:flex">
              <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4l-6 6 6 6" />
              </svg>
              Phineas website
            </Link>
            <Link href="/profile" className={`rounded-full ${active("/profile") ? "ring-2 ring-garnet ring-offset-2 ring-offset-cream" : ""}`}>
              <Avatar />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-24 pt-6 md:px-10">{children}</main>

      {/* Phone tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-ink/[0.08] bg-cream/95 pb-5 pt-2 backdrop-blur md:hidden">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} className={`flex flex-1 flex-col items-center gap-1 text-[10px] ${active(t.href) ? "text-garnet" : "text-ink/50"}`}>
            <svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d={t.icon} />
            </svg>
            {t.label}
          </Link>
        ))}
        <Link href="/profile" className={`flex flex-1 flex-col items-center gap-1 text-[10px] ${active("/profile") ? "text-garnet" : "text-ink/50"}`}>
          <Avatar size={22} />
          Profile
        </Link>
      </nav>
    </div>
  );
}
