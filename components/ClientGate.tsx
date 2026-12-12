"use client";

import { useEffect, useState } from "react";

// Waits for the browser so the persisted store (localStorage) is read before rendering.
export default function ClientGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="min-h-screen bg-cream" />;
  return <>{children}</>;
}
