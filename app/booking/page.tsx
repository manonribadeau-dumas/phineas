"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import FlowHeader from "@/components/FlowHeader";
import { LogoMark } from "@/components/Logo";
import { Arrow, Button, Check, Eyebrow } from "@/components/ui";
import { formatMinutes, totalMinutes, totalPrice } from "@/lib/config/battery";
import { upcomingSlots } from "@/lib/config/mockdata";
import { useStore } from "@/lib/store";
import { useTrack } from "@/lib/trackStore";

export default function Booking() {
  const router = useRouter();
  const { member, retest, setRetest } = useTrack();
  const { selectedTests, addOns, slot, setSlot } = useStore();
  const slots = useMemo(() => upcomingSlots(), []);
  const [day, setDay] = useState(slots[0].id);
  const [time, setTime] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const current = slots.find((s) => s.id === day)!;

  const confirm = () => {
    if (!time) return;
    setSlot({ day: current.day, date: current.date, time });
    if (retest === "planning") setRetest("booked");
    setConfirmed(true);
  };

  return (
    <main className="min-h-screen">
      <FlowHeader step={4} within={0.6} />
      <section className="mx-auto max-w-3xl px-6 pb-24 pt-36">
        <AnimatePresence mode="wait">
          {!confirmed ? (
            <motion.div key="pick" exit={{ opacity: 0, y: -10 }}>
              <Eyebrow>Book your session</Eyebrow>
              <h1 className="mt-5 font-display text-[44px] leading-[1.06] md:text-[60px]">When are you at your best?</h1>
              <p className="mt-4 text-[16px] text-ink/55">
                {formatMinutes(totalMinutes(selectedTests, addOns))} by video, from a quiet room. Mornings give the cleanest baseline.
              </p>

              <div className="mt-12 grid grid-cols-5 gap-2">
                {slots.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setDay(s.id);
                      setTime(null);
                    }}
                    className={`rounded-[18px] border py-4 text-center transition-colors ${
                      day === s.id ? "border-ink bg-ink text-cream" : "border-ink/10 hover:border-ink/30"
                    }`}
                  >
                    <span className="block text-[12px] uppercase tracking-[0.14em] opacity-60">{s.day}</span>
                    <span className="mt-1 block font-display text-[22px]">{s.date}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {current.times.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTime(t)}
                    className={`h-12 rounded-full border text-[15px] tabular-nums transition-colors ${
                      time === t ? "border-garnet bg-garnet text-cream" : "border-ink/10 hover:border-ink/30"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="mt-12 flex items-center justify-between border-t border-ink/[0.08] pt-8">
                <div className="text-[14px] text-ink/55">
                  {time ? (
                    <>
                      <span className="text-ink">
                        {current.day} {current.date}, {time}
                      </span>{" "}
                      · €{totalPrice(addOns)}
                    </>
                  ) : (
                    "Pick a time"
                  )}
                </div>
                <Button disabled={!time} onClick={confirm}>
                  Confirm booking <Arrow />
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="ok" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center">
              <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 18 }} className="inline-block">
                <LogoMark variant="onGarnet" size={72} />
              </motion.div>
              <h1 className="mt-10 font-display text-[48px] leading-tight md:text-[64px]">You’re booked.</h1>
              <p className="mt-4 text-[18px] font-light text-ink/60">
                {slot?.day} {slot?.date} at {slot?.time}. A calendar invite is on its way.
              </p>
              <ul className="mx-auto mt-10 max-w-sm space-y-3 text-left text-[15px] text-ink/70">
                {["A quiet room, door closed", "Laptop on a table, camera on", "Phone in another room", "No coffee in the hour before"].map((x) => (
                  <li key={x} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-cream">
                      <Check />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-12 flex justify-center gap-3">
                <Button onClick={() => router.push("/session")} className="h-14 px-8">
                  Join the session now (demo) <Arrow />
                </Button>
                <Button kind="ghost" className="h-14" onClick={() => setConfirmed(false)}>
                  Change
                </Button>
                {member && (
                  <Button kind="ghost" className="h-14" onClick={() => router.push("/profile")}>
                    Back to my app
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}
