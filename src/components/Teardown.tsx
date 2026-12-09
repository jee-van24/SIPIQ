"use client";
import { useEffect, useRef } from "react";
import { TeardownScene } from "./three";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/*
 * One short line per part, shown while the camera is on it (scroll progress, matching SHOTS in TeardownScene).
 * A mood, not a spec sheet: the details live in the specs section further down.
 */
const LINES: { from: number; to: number; text: string }[] = [
  { from: 0, to: 0.09, text: "Let's open it up." },
  { from: 0.1, to: 0.2, text: "It starts at the top." },
  { from: 0.2, to: 0.29, text: "A face that wakes when you do." },
  { from: 0.29, to: 0.38, text: "A quiet little brain." },
  { from: 0.38, to: 0.5, text: "Two weeks of heartbeat." },
  { from: 0.5, to: 0.64, text: "Heat stays out. Cold stays in." },
  { from: 0.64, to: 0.8, text: "Level drops: a sip. Level rises: a refill." },
  { from: 0.86, to: 1.01, text: "Back in one piece." },
];
const FADE = 0.025; // share of the section's scroll a line takes to fade in or out

/** Scrolling takes the bottle apart and the camera flies in to each part as it comes off, with a line for each. */
export function Teardown() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const lines = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const onScroll = () => {
      // React detaches refs before it removes this listener when the page changes, so a late scroll can find no section.
      if (!section.current) return;
      const r = section.current.getBoundingClientRect();
      const p = clamp01(-r.top / (r.height - window.innerHeight));
      progress.current = p;
      // Styles set directly, not through state: this runs on every scroll frame.
      LINES.forEach((l, i) => {
        const el = lines.current[i];
        if (!el) return;
        const enter = clamp01((p - l.from) / FADE);
        const leave = clamp01((l.to - p) / FADE);
        const shown = Math.min(enter, leave);
        const y = enter < 1 ? (1 - enter) * 28 : -(1 - leave) * 28; // rises in from below, drifts up and away
        el.style.opacity = String(shown);
        el.style.transform = `translateY(${y}px)`;
        el.style.filter = shown < 1 ? `blur(${(1 - shown) * 6}px)` : "";
      });
    };
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={section} id="inside" className="relative h-[420vh]" aria-label="The bottle taken apart, part by part">
      <div className="sticky top-0 h-svh overflow-hidden">
        <TeardownScene progress={progress} />
        <div className="pointer-events-none absolute inset-x-6 bottom-[10svh] md:inset-x-12 md:bottom-[14svh]">
          {LINES.map((l, i) => (
            <p
              key={l.text}
              ref={(el) => void (lines.current[i] = el)}
              className="absolute bottom-0 left-0 max-w-md font-display text-3xl font-bold tracking-tight text-balance opacity-0 md:text-5xl"
            >
              <span className="mb-3 block text-sm font-medium tracking-[0.2em] text-accent">{String(i + 1).padStart(2, "0")}</span>
              {l.text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
