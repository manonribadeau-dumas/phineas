"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import FlowHeader from "@/components/FlowHeader";
import { LogoMark } from "@/components/Logo";
import { useStore } from "@/lib/store";

const LOADER_MS = 2200;

// Short loader right after the landing question, then straight into the questionnaire.
export default function Welcome() {
  const router = useRouter();
  const goal = useStore((s) => s.goal);

  useEffect(() => {
    const t = setTimeout(() => router.replace("/questionnaire"), LOADER_MS);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <main className="min-h-screen">
      <FlowHeader step={1} within={1} />
      <section className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }}>
          <LogoMark size={72} strokeWidth={5} />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-10 font-display text-[40px] leading-tight md:text-[52px]"
        >
          Creating your cognitive path…
        </motion.h1>
        {goal && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-4 text-[15px] text-ink/50"
          >
            Starting from “{goal.trim()}”
          </motion.p>
        )}
        <div className="mt-10 h-[2px] w-48 overflow-hidden rounded-full bg-ink/[0.08]">
          <motion.div
            className="h-full bg-garnet"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: LOADER_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </section>
    </main>
  );
}
