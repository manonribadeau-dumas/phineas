import { visibleQuestions } from "./config/questionnaire";
import type { Answers, Outcome } from "./types";

interface Progress {
  user: unknown;
  answers: Answers;
  outcome: Outcome | null;
  slot: unknown;
  sessionDone: boolean;
  resultsReady?: boolean;
  onboarded?: boolean;
}

// Where someone coming back should land, and how to label it.
export function resumeTarget(s: Progress): { href: string; label: string } | null {
  const answered = visibleQuestions(s.answers).filter((q) => s.answers[q.id] !== undefined).length;
  if (!s.user) return answered > 0 ? { href: "/questionnaire", label: "Continue my questionnaire" } : null;
  if (s.onboarded) return { href: "/home", label: "Open my Phineas app" };
  if (s.resultsReady) return { href: "/results", label: "See my results" };
  if (s.sessionDone) return { href: "/space", label: "See my space" };
  if (s.outcome === "referral") return { href: "/consult", label: "See my recommendation" };
  if (s.slot) return { href: "/space", label: "See my booking" };
  if (s.outcome === "clear") return { href: "/battery", label: "Continue to my battery" };
  if (answered > 0) return { href: "/questionnaire", label: "Continue my questionnaire" };
  return { href: "/welcome", label: "Start my questionnaire" };
}
