"use client";

// State of the tracking app (after the check-up), kept in localStorage.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { JournalEntry } from "./journal";

interface TrackState {
  member: boolean;
  onboarded: boolean;
  connected: Record<string, boolean>;
  options: Record<string, boolean>; // "integration:option" -> on
  done: Record<string, string[]>; // date -> action ids
  journal: Record<string, JournalEntry>; // date -> entry
  best: Record<string, number>; // game id -> best score
  plays: Record<string, number>; // date -> games played
  gamePlays: Record<string, number>; // game id -> games played in the app
  challenges: string[]; // accepted challenge ids
  points: number;
  shareResearch: boolean;
  firstCheckup: string | null; // date the first report was delivered
  retest: "planning" | "booked" | "analysis" | null;

  join: () => void;
  finishOnboarding: () => void;
  toggleConnect: (id: string, options?: string[]) => void;
  toggleOption: (key: string) => void;
  toggleAction: (date: string, id: string, pts: number) => void;
  saveJournal: (date: string, e: JournalEntry, firstTime: boolean) => void;
  recordGame: (date: string, id: string, score: number, higherIsBetter: boolean) => void;
  toggleChallenge: (id: string) => void;
  setShareResearch: (b: boolean) => void;
  setRetest: (r: TrackState["retest"]) => void;
  resetTrack: () => void;
}

const initial = {
  member: false,
  onboarded: false,
  connected: {},
  options: {},
  done: {},
  journal: {},
  best: { nback: 71, focus: 84, switch: 88, reflex: 284 },
  plays: {},
  gamePlays: {},
  challenges: [],
  points: 230,
  shareResearch: false,
  firstCheckup: null as string | null,
  retest: null as TrackState["retest"],
};

export const useTrack = create<TrackState>()(
  persist(
    (set) => ({
      ...initial,
      join: () =>
        set((s) => ({
          member: true,
          firstCheckup: s.firstCheckup ?? new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
        })),
      finishOnboarding: () => set({ onboarded: true }),
      toggleConnect: (id, opts) =>
        set((s) => {
          const on = !s.connected[id];
          const options = { ...s.options };
          (opts ?? []).forEach((o) => (options[`${id}:${o}`] = on));
          return { connected: { ...s.connected, [id]: on }, options };
        }),
      toggleOption: (key) => set((s) => ({ options: { ...s.options, [key]: !s.options[key] } })),
      toggleAction: (date, id, pts) =>
        set((s) => {
          const list = s.done[date] ?? [];
          const on = list.includes(id);
          return {
            done: { ...s.done, [date]: on ? list.filter((x) => x !== id) : [...list, id] },
            points: s.points + (on ? -pts : pts),
          };
        }),
      saveJournal: (date, e, firstTime) =>
        set((s) => ({ journal: { ...s.journal, [date]: e }, points: s.points + (firstTime ? 20 : 0) })),
      recordGame: (date, id, score, higherIsBetter) =>
        set((s) => {
          const prev = s.best[id];
          const better = prev === undefined || (higherIsBetter ? score > prev : score < prev);
          return {
            best: better ? { ...s.best, [id]: score } : s.best,
            plays: { ...s.plays, [date]: (s.plays[date] ?? 0) + 1 },
            gamePlays: { ...s.gamePlays, [id]: (s.gamePlays?.[id] ?? 0) + 1 },
            points: s.points + 10,
          };
        }),
      toggleChallenge: (id) =>
        set((s) => ({ challenges: s.challenges.includes(id) ? s.challenges.filter((c) => c !== id) : [...s.challenges, id] })),
      setShareResearch: (shareResearch) => set({ shareResearch }),
      setRetest: (retest) => set({ retest }),
      resetTrack: () => set({ ...initial }),
    }),
    { name: "phineas-track" },
  ),
);
