"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AnswerValue, Answers, ForcedOutcome, Outcome } from "./types";

interface User {
  email: string;
  provider: "email" | "google";
}

interface State {
  goal: string;
  user: User | null;
  answers: Answers;
  qIndex: number;
  forcedOutcome: ForcedOutcome;
  outcome: Outcome | null;
  selectedTests: string[];
  addOns: string[];
  slot: { day: string; date: string; time: string } | null;
  demoOpen: boolean;
  sessionDone: boolean;
  resultsReady: boolean;

  setGoal: (g: string) => void;
  signIn: (u: User) => void;
  signOut: () => void;
  setAnswer: (id: string, v: AnswerValue) => void;
  setAnswers: (a: Answers) => void;
  setQIndex: (i: number) => void;
  setForcedOutcome: (o: ForcedOutcome) => void;
  setOutcome: (o: Outcome) => void;
  setSelectedTests: (ids: string[]) => void;
  toggleTest: (id: string) => void;
  toggleAddOn: (id: string) => void;
  setSlot: (s: State["slot"]) => void;
  setDemoOpen: (b: boolean) => void;
  setSessionDone: (b: boolean) => void;
  setResultsReady: (b: boolean) => void;
  reset: () => void;
}

const initial = {
  goal: "",
  user: null,
  answers: {},
  qIndex: 0,
  forcedOutcome: "auto" as ForcedOutcome,
  outcome: null,
  selectedTests: [],
  addOns: [],
  slot: null,
  demoOpen: false,
  sessionDone: false,
  resultsReady: false,
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      ...initial,
      setGoal: (goal) => set({ goal }),
      signIn: (user) => set({ user }),
      signOut: () => set({ user: null }),
      setAnswer: (id, v) => set((s) => ({ answers: { ...s.answers, [id]: v } })),
      setAnswers: (answers) => set({ answers }),
      setQIndex: (qIndex) => set({ qIndex }),
      setForcedOutcome: (forcedOutcome) => set({ forcedOutcome }),
      setOutcome: (outcome) => set({ outcome }),
      setSelectedTests: (selectedTests) => set({ selectedTests }),
      toggleTest: (id) =>
        set((s) => ({
          selectedTests: s.selectedTests.includes(id) ? s.selectedTests.filter((t) => t !== id) : [...s.selectedTests, id],
        })),
      toggleAddOn: (id) =>
        set((s) => ({ addOns: s.addOns.includes(id) ? s.addOns.filter((t) => t !== id) : [...s.addOns, id] })),
      setSlot: (slot) => set({ slot }),
      setDemoOpen: (demoOpen) => set({ demoOpen }),
      setSessionDone: (sessionDone) => set({ sessionDone }),
      setResultsReady: (resultsReady) => set({ resultsReady }),
      reset: () => set({ ...initial, forcedOutcome: "auto" }),
    }),
    { name: "phineas-demo" },
  ),
);
