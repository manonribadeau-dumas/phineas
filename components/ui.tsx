"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Kind = "primary" | "dark" | "ghost" | "light";

const kinds: Record<Kind, string> = {
  primary: "bg-garnet text-cream hover:bg-garnet-dark disabled:bg-ink/15 disabled:text-ink/40",
  dark: "bg-ink text-cream hover:bg-ink/85 disabled:bg-ink/15 disabled:text-ink/40",
  ghost: "hairline text-ink hover:bg-ink/[0.04] disabled:text-ink/30",
  light: "bg-cream text-ink hover:bg-white",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 h-12 text-[15px] font-medium transition-colors duration-200 disabled:cursor-not-allowed";

export function Button({ kind = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Kind }) {
  return <button {...p} className={`${base} ${kinds[kind]} ${className}`} />;
}

export function ButtonLink({ href, kind = "primary", className = "", children }: { href: string; kind?: Kind; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${base} ${kinds[kind]} ${className}`}>
      {children}
    </Link>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-[12px] font-medium uppercase tracking-[0.18em] text-ink/45 ${className}`}>{children}</p>;
}
