"use client";

import { LogoMark } from "@/components/Logo";
import { ButtonLink } from "@/components/ui";
import { allTests } from "@/lib/config/battery";
import { brand } from "@/lib/config/mockdata";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

export default function Done() {
  const selected = useStore((s) => s.selectedTests);
  const setSessionDone = useStore((s) => s.setSessionDone);
  const { member, retest, setRetest } = useTrack();
  useEffect(() => {
    setSessionDone(true);
    if (member && (retest === "booked" || retest === "planning")) setRetest("analysis");
  }, [setSessionDone, member, retest, setRetest]);
  const n = allTests.filter((t) => selected.includes(t.id)).length;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-cream">
      <LogoMark variant="onBlack" size={84} />
      <h1 className="mt-10 font-display text-[52px] leading-tight md:text-[80px]">Session complete.</h1>
      <p className="mt-5 max-w-lg text-[18px] font-light leading-relaxed text-cream/80">
        {n || "All"} tests done. {member ? "Your updated profile will appear in your app within 48 hours, next to your first one." : "Your cognitive profile and your first recommendations will be ready within 48 hours."}
      </p>
      <p className="mt-14 font-display text-[22px] italic text-cream/70">{brand.baseline}</p>
      <ButtonLink href={member ? "/profile" : "/space"} kind="light" className="mt-10">
        {member ? "Back to Phineas" : "Go to my space"}
      </ButtonLink>
    </main>
  );
}
