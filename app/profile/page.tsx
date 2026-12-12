"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AppShell, { Avatar, displayName } from "@/components/AppShell";
import Integrations, { Toggle } from "@/components/Integrations";
import Radar from "@/components/Radar";
import { Arrow, Button, Eyebrow } from "@/components/ui";
import { abilities } from "@/lib/config/battery";
import { profile, profileHeadline, strengths, watchPoints } from "@/lib/config/results";
import { integrations, levelFor } from "@/lib/config/tracking";
import { brand } from "@/lib/config/mockdata";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

const short: Record<string, string> = {
  attention: "Attention",
  working_memory: "Memory",
  flexibility: "Flexibility",
  inhibition: "Inhibition",
  speed: "Speed",
};

export default function Profile() {
  const router = useRouter();
  const s = useStore();
  const t = useTrack();
  const [confirm, setConfirm] = useState(false);
  const lvl = levelFor(t.points);
  const nextDue = new Date();
  nextDue.setMonth(nextDue.getMonth() + 6);

  // Re-test: same journey as the first check-up (battery, slot, session), then back here.
  const bookRetest = () => {
    t.setRetest("planning");
    s.setSlot(null);
    s.setSessionDone(false);
    router.push("/battery");
  };

  const exportData = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      checkup: { goal: s.goal, answers: s.answers, tests: s.selectedTests, slot: s.slot },
      tracking: { journal: t.journal, done: t.done, best: t.best, connected: t.connected, points: t.points },
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "phineas-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteAll = () => {
    t.resetTrack();
    s.reset();
    router.push("/");
  };

  return (
    <AppShell>
      {/* Identity */}
      <section className="flex flex-wrap items-center gap-6">
        <Avatar size={88} />
        <div className="flex-1">
          <h1 className="font-display text-[44px] leading-none">{displayName(s.user?.email)}</h1>
          <p className="mt-2 text-[14px] text-ink/50">{s.user?.email ?? "Demo account"} · Phineas Membership</p>
          <button
            onClick={() => {
              s.signOut();
              router.push("/");
            }}
            className="mt-3 rounded-full border border-ink/15 px-4 py-1.5 text-[13px] hover:border-ink"
          >
            Sign out
          </button>
        </div>
        <div className="rounded-[20px] bg-ink px-6 py-4 text-cream">
          <p className="text-[11px] uppercase tracking-[0.14em] text-cream/40">Level {lvl.index + 1}</p>
          <p className="font-display text-[24px]">{lvl.name}</p>
          <p className="text-[12px] text-cream/50">{t.points} pts</p>
        </div>
      </section>

      {/* Initial check-up */}
      <section className="mt-14">
        <Eyebrow>My initial check-up</Eyebrow>
        <div className="mt-5 grid items-center gap-6 rounded-[24px] border border-ink/[0.09] p-7 md:grid-cols-[1fr_320px]">
          <div>
            <h2 className="font-display text-[34px] leading-tight">{profileHeadline}</h2>
            {s.goal && <p className="mt-3 text-[15px] text-ink/55">You asked: “{s.goal}”</p>}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[12px] uppercase tracking-[0.14em] text-ink/40">Strengths</p>
                <ul className="mt-2 space-y-1 text-[15px]">
                  {strengths.map((x) => <li key={x.title}>{x.title}</li>)}
                </ul>
              </div>
              <div>
                <p className="text-[12px] uppercase tracking-[0.14em] text-garnet">To watch</p>
                <ul className="mt-2 space-y-1 text-[15px]">
                  {watchPoints.map((x) => <li key={x.title}>{x.title}</li>)}
                </ul>
              </div>
            </div>
            <Link href="/results" className="mt-7 inline-flex items-center gap-2 text-[14px] font-medium hover:text-garnet">
              See my full report <Arrow />
            </Link>
            <p className="mt-2 text-[12px] text-ink/40">Next full re-test included in 6 months.</p>
          </div>
          <Radar axes={abilities.map((a) => ({ label: short[a.id], value: profile[a.id].percentile }))} />
        </div>
      </section>

      {/* Check-ups history */}
      <section className="mt-14">
        <Eyebrow>My check-ups</Eyebrow>
        <div className="mt-5 overflow-hidden rounded-[24px] border border-ink/[0.09]">
          <div className="flex flex-wrap items-center gap-5 px-6 py-5">
            <span className="font-display text-[22px] text-ink/35">01</span>
            <div className="flex-1">
              <p className="text-[16px] font-medium">Initial check-up</p>
              <p className="mt-0.5 text-[13px] text-ink/50">{t.firstCheckup ?? "Delivered"} · {profileHeadline}</p>
            </div>
            <Link href="/results" className="flex h-10 items-center gap-2 rounded-full border border-ink/15 px-5 text-[13px] font-medium hover:border-ink">
              See report <Arrow />
            </Link>
          </div>
          {t.retest && t.retest !== "planning" ? (
            <div className="flex flex-wrap items-center gap-5 border-t border-ink/[0.07] px-6 py-5">
              <span className="font-display text-[22px] text-ink/35">02</span>
              <div className="flex-1">
                <p className="text-[16px] font-medium">6-month re-test</p>
                <p className="mt-0.5 text-[13px] text-ink/50">
                  {t.retest === "booked"
                    ? `Booked · ${s.slot ? `${s.slot.day} ${s.slot.date}, ${s.slot.time}` : "date to confirm"}`
                    : "Done · your updated profile arrives within 48 hours"}
                </p>
              </div>
              {t.retest === "booked" ? (
                <Button onClick={() => router.push("/session")} className="h-10 text-[13px]">
                  Join session <Arrow />
                </Button>
              ) : (
                <span className="rounded-full bg-ink px-4 py-2 text-[12px] text-cream">In analysis</span>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-5 border-t border-ink/[0.07] bg-ink px-6 py-6 text-cream">
              <span className="font-display text-[22px] text-cream/35">02</span>
              <div className="flex-1">
                <p className="text-[16px] font-medium">Next check-up, included</p>
                <p className="mt-0.5 text-[13px] text-cream/55">
                  Recommended from {nextDue.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}. See how your profile has moved.
                </p>
              </div>
              <Button onClick={bookRetest} className="h-10 text-[13px]">
                Book my next check-up <Arrow />
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Connected services */}
      <section className="mt-14">
        <Eyebrow>Connected services</Eyebrow>
        <div className="mt-5">
          <Integrations items={integrations} />
        </div>
      </section>

      {/* My data */}
      <section className="mt-14">
        <Eyebrow>My data</Eyebrow>
        <div className="mt-5 overflow-hidden rounded-[24px] border border-ink/[0.09]">
          <div className="flex items-center gap-5 px-6 py-5">
            <div className="flex-1">
              <p className="text-[16px] font-medium">Contribute to research</p>
              <p className="mt-0.5 text-[13px] text-ink/50">Share anonymised results with partner labs. Off by default, never sold.</p>
            </div>
            <Toggle on={t.shareResearch} onClick={() => t.setShareResearch(!t.shareResearch)} label="Contribute to research" />
          </div>
          <div className="flex items-center gap-5 border-t border-ink/[0.07] px-6 py-5">
            <div className="flex-1">
              <p className="text-[16px] font-medium">Download my data</p>
              <p className="mt-0.5 text-[13px] text-ink/50">Your check-up, journal and training, in one file.</p>
            </div>
            <button onClick={exportData} className="h-10 rounded-full border border-ink/15 px-5 text-[13px] font-medium hover:border-ink">
              Download
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-5 border-t border-ink/[0.07] px-6 py-5">
            <div className="flex-1">
              <p className="text-[16px] font-medium">Delete everything</p>
              <p className="mt-0.5 text-[13px] text-ink/50">Erases your account and all your data. This can’t be undone.</p>
            </div>
            {confirm ? (
              <div className="flex gap-2">
                <button onClick={() => setConfirm(false)} className="h-10 rounded-full border border-ink/15 px-5 text-[13px]">
                  Cancel
                </button>
                <Button onClick={deleteAll} className="h-10 text-[13px]">
                  Yes, delete
                </Button>
              </div>
            ) : (
              <button onClick={() => setConfirm(true)} className="h-10 rounded-full border border-garnet/40 px-5 text-[13px] font-medium text-garnet hover:bg-garnet hover:text-cream">
                Delete
              </button>
            )}
          </div>
        </div>
        <p className="mt-4 text-[12px] text-ink/40">Encrypted at rest and in transit. Phineas is not a medical device.</p>
      </section>

      {/* Way back to the public site */}
      <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-ink/[0.08] pt-6 text-[13px] text-ink/45">
        <span>{brand.baseline}</span>
        <span className="flex gap-6">
          <Link href="/" className="hover:text-ink">About Phineas</Link>
          <Link href="/#trust" className="hover:text-ink">Privacy</Link>
        </span>
      </footer>
    </AppShell>
  );
}
