"use client";
import { useEffect, useRef } from "react";
import { TeardownScene } from "./three";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/*
 * One short line per part, shown while the camera is on it (scroll progress, matching SHOTS in TeardownScene).
 * Each says plainly what the part does; the specs section further down has the how.
 * The last line waits until the parts are home (they finish at 0.9, see `back` in three/shared.ts).
 */
const LINES: { from: number; to: number; text: string }[] = [
  { from: 0, to: 0.09, text: "Let's open it up." },
  { from: 0.1, to: 0.2, text: "Everything smart lives in the lid." },
  { from: 0.2, to: 0.29, text: "A screen that stays dark until you tap it." },
  { from: 0.29, to: 0.38, text: "A chip that logs each sip. No phone needed." },
  { from: 0.38, to: 0.5, text: "14 days on one charge." },
  { from: 0.5, to: 0.64, text: "A vacuum between two steel walls: 24 h cold, 12 h hot." },
  { from: 0.64, to: 0.9, text: "Level drops: a sip. Level rises: a refill." },
  { from: 0.9, to: 1.01, text: "Back in one piece." },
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
    <section ref={section} id="inside" className="relative h-[300vh]" aria-labelledby="inside-heading">
      <h2 id="inside-heading" className="sr-only">
        Inside the bottle, part by part
      </h2>
      <div className="sticky top-0 h-svh overflow-hidden">
        <TeardownScene progress={progress} />
        {/* Wash behind the captions so a part passing underneath never runs through the words. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[45svh] bg-linear-to-t from-bg/85 via-bg/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-6 bottom-[10svh] md:inset-x-12 md:bottom-[14svh]">
          {LINES.map((l, i) => (
            <p
              key={l.text}
              ref={(el) => void (lines.current[i] = el)}
              className="absolute bottom-0 left-0 max-w-md font-display text-3xl font-bold tracking-tight text-balance opacity-0 md:text-5xl"
            >
              <span className="mb-3 block text-sm font-medium tracking-[0.2em] text-accent">{String(i + 1).padStart(2, "0")} / {String(LINES.length).padStart(2, "0")}</span>
              {l.text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
