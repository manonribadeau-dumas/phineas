"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "./ui";
import type { Integration } from "@/lib/config/tracking";
import { useTrack } from "@/lib/trackStore";

export function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-ink" : "bg-ink/15"}`}
    >
      <motion.span
        className="absolute top-1 h-5 w-5 rounded-full bg-cream"
        animate={{ left: on ? 24 : 4 }}
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
      />
    </button>
  );
}

// List of connectable services, in the Phineas style (cards, pills, toggles).
export default function Integrations({ items }: { items: Integration[] }) {
  const { connected, options, toggleConnect, toggleOption } = useTrack();
  return (
    <div className="overflow-hidden rounded-[22px] border border-ink/[0.09]">
      {items.map((it, i) => {
        const on = Boolean(connected[it.id]);
        return (
          <div key={it.id} className={i ? "border-t border-ink/[0.07]" : ""}>
            <div className={`flex items-center gap-4 px-6 py-5 transition-colors ${on ? "bg-ink/[0.03]" : ""}`}>
              <div className="flex-1">
                <p className="text-[16px] font-medium">{it.name}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-ink/50">{it.description}</p>
              </div>
              {on ? (
                <div className="flex items-center gap-2">
                  <span className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-medium text-cream">
                    <Check className="text-cream" /> Connected
                  </span>
                  <button
                    onClick={() => toggleConnect(it.id, it.options)}
                    aria-label={`Disconnect ${it.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink/40 hover:bg-ink/[0.05] hover:text-garnet"
                  >
                    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                      <path d="M5 5l10 10M15 5L5 15" />
                    </svg>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => toggleConnect(it.id, it.options)}
                  className="h-10 rounded-full border border-ink/15 px-5 text-[13px] font-medium transition-colors hover:border-ink hover:bg-ink hover:text-cream"
                >
                  Connect
                </button>
              )}
            </div>
            <AnimatePresence initial={false}>
              {on && it.options && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden bg-ink/[0.03]"
                >
                  {it.options.map((o) => {
                    const key = `${it.id}:${o}`;
                    return (
                      <div key={o} className="ml-6 flex items-center justify-between border-t border-ink/[0.06] py-3.5 pl-4 pr-6 text-[14px]">
                        {o}
                        <Toggle on={Boolean(options[key])} onClick={() => toggleOption(key)} label={o} />
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
