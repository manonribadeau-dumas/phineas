"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow, Button, Check } from "@/components/ui";

// Environment check before the tests: real camera, light and noise readings,
// plus two commitments ticked by the person.
export default function EnvCheck({ onReady }: { onReady: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [on, setOn] = useState(false);
  const [level, setLevel] = useState(0);
  const [lux, setLux] = useState(0);
  const [manual, setManual] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let raf = 0;
    let cancelled = false;
    // Nothing is requested until the person clicks "Turn on camera and microphone".
    if (attempt === 0) return;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true });
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        if (video.current) video.current.srcObject = stream;
        setOn(true);
        ctx = new AudioContext();
        void ctx.resume();
        const analyser = ctx.createAnalyser();
        ctx.createMediaStreamSource(stream).connect(analyser);
        const buf = new Uint8Array(1024);
        const canvas = document.createElement("canvas");
        canvas.width = 32;
        canvas.height = 24;
        const c2d = canvas.getContext("2d", { willReadFrequently: true });
        let frame = 0;
        const tick = () => {
          analyser.getByteTimeDomainData(buf);
          let sum = 0;
          for (const b of buf) sum += (b - 128) ** 2;
          setLevel(Math.min(100, Math.sqrt(sum / buf.length) * 4));
          if (frame++ % 15 === 0 && c2d && video.current && video.current.readyState >= 2) {
            c2d.drawImage(video.current, 0, 0, 32, 24);
            const px = c2d.getImageData(0, 0, 32, 24).data;
            let s = 0;
            for (let i = 0; i < px.length; i += 4) s += 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
            setLux(s / (px.length / 4));
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Access denied");
      }
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ctx?.close();
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [attempt]);

  const checks = [
    { id: "cam", label: "Camera on", ok: on, info: on ? "Face well framed" : (error ? "Blocked by the browser" : "Not on yet") },
    { id: "light", label: "Enough light", ok: on && lux > 60, info: on ? `Brightness ${Math.round(lux)}/255` : "-" },
    { id: "noise", label: "Quiet room", ok: on && level < 25, info: on ? `Background noise ${Math.round(level)}/100` : "-" },
    { id: "notif", label: "Notifications off", ok: !!manual.notif, manual: true, info: "Phone on do not disturb" },
    { id: "alone", label: "Alone, no interruption for the session", ok: !!manual.alone, manual: true, info: "On your honour" },
  ];
  const allOk = checks.every((c) => c.ok);

  return (
    <div className="mx-auto grid h-full w-full max-w-5xl content-center gap-6 px-6 py-20 md:grid-cols-[1.2fr_1fr]">
      <div className="md:col-span-2">
        <p className="text-[12px] uppercase tracking-[0.16em] text-cream/40">Before we start · Environment check</p>
        <h2 className="mt-3 font-display text-[34px] leading-tight md:text-[44px]">The right conditions, for reliable results.</h2>
        <p className="mt-2 text-[15px] text-cream/55">Your camera and microphone stay on during the tests, to check the testing conditions.</p>
      </div>
      <div className="overflow-hidden rounded-[20px] border border-cream/10 bg-[#222]">
        <div className="relative aspect-video">
          <video ref={video} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />
          {!on && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
              {attempt === 0 || error ? (
                <button
                  onClick={() => {
                    setError(null);
                    setAttempt((n) => n + 1);
                  }}
                  className="rounded-full bg-cream px-6 py-3 text-[15px] font-medium text-ink hover:bg-white"
                >
                  {error ? "Try again" : "Turn on camera and microphone"}
                </button>
              ) : (
                <p className="text-[14px] text-cream/70">Click “Allow” in the browser pop-up.</p>
              )}
              {error && (
                <p className="max-w-sm text-[12px] text-cream/50">
                  Blocked by the browser: click the camera icon in the address bar, allow camera and microphone, then try again.
                </p>
              )}
            </div>
          )}
          {on && <div className="pointer-events-none absolute left-1/2 top-1/2 h-3/4 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-dashed border-cream/50" />}
        </div>
        <div className="px-4 py-3">
          <p className="text-[11px] text-cream/40">Microphone</p>
          <div className="mt-1 h-[3px] rounded-full bg-cream/10">
            <div className="h-full rounded-full bg-garnet transition-all" style={{ width: `${level}%` }} />
          </div>
        </div>
      </div>
      <div className="rounded-[20px] border border-cream/10 p-6">
        <ul className="space-y-4">
          {checks.map((c) => (
            <li key={c.id} className="flex items-start gap-3">
              <button
                disabled={!c.manual}
                onClick={() => setManual((m) => ({ ...m, [c.id]: !m[c.id] }))}
                aria-label={c.label}
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  c.ok ? "border-cream bg-cream text-ink" : c.manual ? "border-cream/40 hover:border-cream" : "border-cream/20"
                }`}
              >
                {c.ok && <Check />}
              </button>
              <div>
                <p className="text-[14px]">
                  {c.label} {c.ok ? <span className="text-cream/50">· OK</span> : <span className="text-garnet">· to fix</span>}
                </p>
                <p className="text-[12px] text-cream/40">{c.info}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button kind="light" disabled={!allOk} onClick={onReady}>
            Start the session <Arrow />
          </Button>
          {!allOk && (
            <button onClick={onReady} className="rounded-full border border-cream/20 px-4 py-2 text-[13px] text-cream/70 hover:border-cream hover:text-cream">
              Continue without camera (demo)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
