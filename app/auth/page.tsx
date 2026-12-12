"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui";
import { resumeTarget } from "@/lib/progress";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

// Mocked sign-in: nothing is checked, nothing is sent.
export default function Auth() {
  const router = useRouter();
  const goal = useStore((s) => s.goal);
  const signIn = useStore((s) => s.signIn);
  const onboarded = useTrack((t) => t.onboarded);
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const go = (provider: "email" | "google") => {
    const user = { email: provider === "google" ? "you@gmail.com" : email || "you@company.com", provider };
    signIn(user);
    // Past the questionnaire (analysis, booking, session, member): resume. Otherwise: analysis.
    const next = resumeTarget({ ...useStore.getState(), user, onboarded });
    const pastQuestionnaire = next && next.href !== "/questionnaire" && next.href !== "/welcome";
    router.push(pastQuestionnaire ? next.href : "/analysis");
  };

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="flex flex-col px-6 py-6 md:px-14">
        <Link href="/">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-16">
          <h1 className="font-display text-[44px] leading-[1.05] tracking-[-0.01em]">
            {mode === "signup" ? "Save your profile." : "Welcome back."}
          </h1>
          <p className="mt-3 text-[15px] text-ink/55">Log in to save your profile. It takes ten seconds, and your answers stay private.</p>

          <button
            onClick={() => go("google")}
            className="mt-10 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-ink/12 text-[15px] font-medium transition-colors hover:bg-ink/[0.04]"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-ink/25 text-[11px] font-semibold">G</span>
            Continue with Google
          </button>

          <div className="my-7 flex items-center gap-4 text-[12px] text-ink/35">
            <span className="h-px flex-1 bg-ink/10" />
            or
            <span className="h-px flex-1 bg-ink/10" />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              go("email");
            }}
            className="space-y-3"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email"
              className="h-12 w-full rounded-[14px] border border-ink/12 bg-white/60 px-4 text-[15px] placeholder:text-ink/35 focus:border-ink/35"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="h-12 w-full rounded-[14px] border border-ink/12 bg-white/60 px-4 text-[15px] placeholder:text-ink/35 focus:border-ink/35"
            />
            <Button type="submit" className="w-full">
              {mode === "signup" ? "Create account" : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-[13px] text-ink/50">
            {mode === "signup" ? "Already have an account? " : "New to Phineas? "}
            <button onClick={() => setMode(mode === "signup" ? "signin" : "signup")} className="text-ink underline underline-offset-4">
              {mode === "signup" ? "Sign in" : "Create one"}
            </button>
          </p>
        </div>
      </section>

      <section className="hidden flex-col justify-end bg-ink p-14 text-cream md:flex">
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-cream/40">You asked</p>
        <blockquote className="mt-5 font-display text-[40px] leading-[1.15]">
          “{goal.trim() || "What do you want to know about your brain?"}”
        </blockquote>
        <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-cream/55">
          We kept it, with your answers. Together they shape your test battery.
        </p>
      </section>
    </main>
  );
}
