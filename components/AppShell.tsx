"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { HomeIcon, JournalIcon, TrainIcon } from "./Icons";
import { useStore } from "@/lib/store";

const tabs = [
  { href: "/home", label: "Home", Icon: HomeIcon },
  { href: "/journal", label: "My journal", Icon: JournalIcon },
  { href: "/train", label: "Train", Icon: TrainIcon },
];

export function displayName(email?: string): string {
  const raw = (email ?? "").split("@")[0];
  if (!raw || raw === "you") return "Thomas";
  const first = raw.split(/[._-]/)[0];
  return first[0].toUpperCase() + first.slice(1);
}

// Initials from the email name ("thomas.martin" -> "TM"), else the first name's initial.
export function initials(email?: string): string {
  const raw = (email ?? "").split("@")[0];
  const parts = raw.split(/[._-]/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return displayName(email)[0];
}

export function Avatar({ size = 36 }: { size?: number }) {
  const email = useStore((s) => s.user?.email);
  return (
    <span
      className="flex items-center justify-center rounded-full bg-garnet font-sans font-medium tracking-wide text-cream"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-label="Profile"
    >
      {initials(email)}
    </span>
  );
}

// Layout of the tracking app: top bar on desktop, tab bar at the bottom on phones.
export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const active = (href: string) => path === href || path.startsWith(href + "/");
  // The header is see-through over the wash, and only frosts once the page scrolls.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div className="relative min-h-screen pb-24 md:pb-0">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(90%_100%_at_50%_0%,rgba(155,27,48,0.17)_0%,rgba(155,27,48,0.07)_45%,rgba(155,27,48,0)_100%)]"
      />
      <header className={`sticky top-0 z-30 transition-colors duration-300 ${scrolled ? "bg-cream/80 backdrop-blur-md" : "bg-transparent"}`}>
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
                className={`flex items-center gap-2 rounded-full px-5 py-2 text-[14px] transition-colors ${
                  active(t.href) ? "bg-ink text-cream" : "text-ink/55 hover:text-ink"
                }`}
              >
                <t.Icon size={18} />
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

      <main className="relative mx-auto max-w-5xl px-6 pb-24 pt-6 md:px-10">{children}</main>

      {/* Phone tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-ink/[0.08] bg-cream/95 pb-5 pt-2 backdrop-blur md:hidden">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} className={`flex flex-1 flex-col items-center gap-1 text-[10px] ${active(t.href) ? "text-garnet" : "text-ink/50"}`}>
            <t.Icon size={24} filled={active(t.href)} />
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
