"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { demoAnswers, demoGoal } from "@/lib/config/mockdata";
import { questionPages } from "@/lib/config/questionnaire";
import { useStore } from "@/lib/store";

// /demo : loads the clean demo profile (Thomas, no medical signal) and goes to the analysis.
export default function Demo() {
  const router = useRouter();
  useEffect(() => {
    const s = useStore.getState();
    s.reset();
    s.setGoal(demoGoal);
    s.signIn({ email: "thomas.martin@example.com", provider: "email" });
    s.setAnswers(demoAnswers);
    s.setQIndex(questionPages(demoAnswers).length - 1);
    router.replace("/analysis");
  }, [router]);
  return null;
}
