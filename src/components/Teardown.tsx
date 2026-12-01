"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { TeardownScene } from "./three";

// Windows match the part timeline in three/Bottle.tsx.
const STAGES = [
  { from: 0.08, name: "Smart lid", body: "Twists off in one turn. It holds the screen, the chip and the battery, so the bottle itself is plain steel you can wash." },
  { from: 0.18, name: "Touchscreen", body: "Tap to set today's goal. The bar fills as you drink and turns green when you hit it." },
  { from: 0.28, name: "Tracking chip", body: "Logs every drop in level as a sip and every rise as a refill, so topping up never inflates your count." },
  { from: 0.36, name: "Battery", body: "Up to 14 days per charge. Snap on the magnetic USB-C cable to top up." },
  { from: 0.46, name: "Vacuum walls", body: "Two steel walls with a vacuum between them keep drinks cold for 24 hours or hot for 12." },
  { from: 0.6, name: "Level sensor", body: "A capacitive strip runs the full height of the inner wall and measures what's left to within 10 ml." },
  { from: 0.8, name: "Back together", body: "Seal, chip and lid click back into place. Leak-proof and ready for your bag." },
];
const INTRO = { name: "What's inside", body: "Scroll, or drag along the line, to take the bottle apart." };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// The stages are unevenly spaced in scroll progress (they follow the animation), but the line shows them evenly:
// each stage sits at an equal step down the line and the knob is remapped piecewise between them.
const AT_PROGRESS = [0, ...STAGES.map((st) => st.from), 1];
const ON_LINE = AT_PROGRESS.map((_, i) => i / (AT_PROGRESS.length - 1));
const remap = (x: number, from: number[], to: number[]) => {
  const i = Math.max(0, from.findLastIndex((f) => f <= x) - (x >= 1 ? 1 : 0));
  return to[i] + ((x - from[i]) / (from[i + 1] - from[i])) * (to[i + 1] - to[i]);
};
const toLine = (p: number) => remap(clamp01(p), AT_PROGRESS, ON_LINE);
const fromLine = (d: number) => remap(clamp01(d), ON_LINE, AT_PROGRESS);

export function Teardown() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [s, setS] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      // React detaches refs before it removes this listener when the page changes, so a late scroll can find no section.
      if (!section.current) return;
      const r = section.current.getBoundingClientRect();
      progress.current = clamp01(-r.top / (r.height - window.innerHeight));
      setS(progress.current);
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

  // The line drives the page scroll, so scrolling and dragging always agree.
  const scrollToProgress = (p: number, behavior: ScrollBehavior = "instant") => {
    const r = section.current!.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + clamp01(p) * (r.height - window.innerHeight), behavior });
  };
  const fromPointer = (e: PointerEvent) => {
    const r = track.current!.getBoundingClientRect();
    scrollToProgress(fromLine((e.clientY - r.top) / r.height));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 0.04, ArrowRight: 0.04, ArrowUp: -0.04, ArrowLeft: -0.04, Home: -1, End: 1 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    scrollToProgress(s + step);
  };

  const active = [...STAGES].reverse().find((st) => s >= st.from) ?? INTRO;

  return (
    <section ref={section} id="inside" className="relative h-[420vh]" aria-label="What's inside the bottle">
      <div className="sticky top-0 h-svh overflow-hidden">
        <TeardownScene progress={progress} />

        <h2 className="pointer-events-none absolute top-24 left-6 font-display text-5xl font-bold tracking-tight md:left-12 md:text-7xl">
          Take it apart.
        </h2>

        {/* Switch line: stage names sit on the line; drag the knob, click a name, or use arrow keys. */}
        <div className="absolute top-1/2 left-6 flex -translate-y-1/2 gap-4 md:left-12">
          <div
            ref={track}
            className="relative h-[52vh] w-8 cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              fromPointer(e);
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
          >
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-fg/20" />
            <div className="absolute top-0 left-1/2 w-0.5 -translate-x-1/2 bg-accent" style={{ height: `${toLine(s) * 100}%` }} />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Teardown progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(s * 100)}
              aria-valuetext={active.name}
              onKeyDown={onKey}
              className="absolute left-1/2 size-5 -translate-1/2 rounded-full border-2 border-bg bg-accent shadow-[0_0_0_6px_color-mix(in_oklab,var(--color-accent)_25%,transparent)]"
              style={{ top: `${toLine(s) * 100}%` }}
            />
          </div>
          <ol className="relative hidden h-[52vh] w-36 text-sm md:block">
            {STAGES.map((st, i) => (
              <li key={st.name} className="absolute -translate-y-1/2" style={{ top: `${ON_LINE[i + 1] * 100}%` }}>
                <button
                  onClick={() => scrollToProgress(st.from + 0.03, "smooth")}
                  className={`text-left transition-colors ${st === active ? "font-semibold text-fg" : "text-muted"}`}
                >
                  {st.name}
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Mobile: card at the bottom. Desktop: centred in the space right of the bottle. */}
        <div className="pointer-events-none absolute right-4 bottom-6 left-4 md:inset-y-0 md:right-12 md:left-auto md:flex md:w-[min(28rem,30vw)] md:items-center">
          <div
            key={active.name}
            aria-live="polite"
            className="pointer-events-auto rounded-card bg-bg/75 p-4 backdrop-blur-sm motion-safe:animate-fade-in md:bg-transparent md:p-0 md:backdrop-blur-none"
          >
            {active !== INTRO && (
              <p className="font-medium text-accent tabular-nums">
                {String(STAGES.findIndex((st) => st === active) + 1).padStart(2, "0")} / {String(STAGES.length).padStart(2, "0")}
              </p>
            )}
            <h3 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-5xl">{active.name}</h3>
            <p className="mt-4 text-muted md:text-lg">{active.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
