"use client";
import { startTransition, useEffect, useRef, useState } from "react";
import { expirePayment } from "../../actions";

const R = 52;
const C = 2 * Math.PI * R;
const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** A ring that empties as the payment window runs out. The server's clock decides; this only follows it. */
export function Countdown({ deadline, serverNow, total }: { deadline: number; serverNow: number; total: number }) {
  const [left, setLeft] = useState(deadline - serverNow);
  const fired = useRef(false);
  useEffect(() => {
    const skew = Date.now() - serverNow;
    const tick = () => {
      const ms = deadline - (Date.now() - skew);
      setLeft(ms);
      // A little past zero, so the server agrees the window has closed when it checks.
      if (ms < -1500 && !fired.current) {
        fired.current = true;
        startTransition(() => expirePayment());
      }
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [deadline, serverNow]);

  const urgent = left < 60_000;
  return (
    <div className="flex items-center gap-5" role="timer" aria-live="off" aria-label={`Time left to pay: ${mmss(left)}`}>
      <svg viewBox="0 0 120 120" className={`size-24 shrink-0 -rotate-90 ${urgent ? "motion-safe:animate-pulse" : ""}`} aria-hidden>
        <circle cx="60" cy="60" r={R} fill="none" strokeWidth="8" className="stroke-border" />
        <circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - Math.max(0, left) / total)}
          className={`transition-[stroke-dashoffset] duration-300 ease-linear ${urgent ? "stroke-hot" : "stroke-accent"}`}
        />
      </svg>
      <div>
        <p className={`font-display text-4xl font-bold tabular-nums ${urgent ? "text-hot" : ""}`}>{mmss(left)}</p>
        <p className="text-sm text-muted">{urgent ? "Almost out of time" : "left to pay and send the reference"}</p>
      </div>
    </div>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => (setDone(true), setTimeout(() => setDone(false), 1500)))}
      className="rounded-full border border-border px-3 py-1 text-xs font-medium transition-colors hover:bg-fg hover:text-bg"
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}
