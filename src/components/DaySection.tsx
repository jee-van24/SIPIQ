"use client";
import { useEffect, useRef, useState } from "react";
import { DayScene } from "./three";
import { brand } from "@/lib/brand";
import { DAY } from "@/lib/day";

const LAST = DAY.length - 1;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Pinned section: vertical scroll slides four moments of the day sideways while one 3D bottle travels with them. */
export function DaySection() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      // React detaches refs before it removes this listener when the page changes, so a late scroll can find no section.
      if (!section.current) return;
      const r = section.current.getBoundingClientRect();
      const p = clamp01(-r.top / (r.height - window.innerHeight));
      // Each moment rests for the first and last quarter of its stretch and eases across in the middle half,
      // so most of the scroll shows a settled slide instead of two half-slides and a bottle mid-flight.
      const seg = p * LAST;
      const i = Math.min(Math.floor(seg), LAST - 1);
      const t = clamp01((seg - i - 0.25) / 0.5);
      const pos = i + t * t * (3 - 2 * t);
      progress.current = pos / LAST;
      if (track.current) track.current.style.transform = `translate3d(${-pos * 100}vw,0,0)`;
      setActive(Math.round(pos));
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

  const goTo = (i: number) => {
    const r = section.current!.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + (i / LAST) * (r.height - window.innerHeight), behavior: "smooth" });
  };

  return (
    <section ref={section} id="day" className="relative h-[300vh]" aria-labelledby="day-heading">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* First in the DOM so screen readers meet the h2 before the slides' h3s; z-10 keeps it above them. */}
        <div className="absolute top-20 right-6 left-6 z-10 flex flex-wrap items-baseline justify-between gap-x-4 md:right-12 md:left-12">
          <h2 id="day-heading" className="font-display text-4xl font-bold tracking-tight md:text-5xl">
            A day with {brand.name}
          </h2>
          <nav aria-label="Moments of the day" className="flex gap-1 text-sm">
            {DAY.map((d, i) => (
              <button
                key={d.time}
                onClick={() => goTo(i)}
                aria-current={i === active}
                className={`min-h-11 min-w-11 border-b-2 px-1 tabular-nums transition-colors ${i === active ? "border-accent text-fg" : "border-transparent text-muted"}`}
              >
                {d.time}
              </button>
            ))}
          </nav>
        </div>

        <div ref={track} className="flex h-full will-change-transform" style={{ width: `${DAY.length * 100}vw` }}>
          {DAY.map((d) => (
            <article key={d.time} className="relative flex h-full w-screen shrink-0 px-6 md:px-12">
              <span
                aria-hidden
                className="pointer-events-none absolute right-[4vw] bottom-[4vh] font-display text-[26vw] leading-none font-extrabold text-transparent [-webkit-text-stroke:2px_var(--color-border)] md:text-[17vw]"
              >
                {/* "06:30": fill the hour's last digit and the minutes' first digit in the accent, leave the rest outlined. */}
                {[...d.time].map((ch, k) => (
                  <span key={k} className={k === 1 || k === 3 ? "text-accent [-webkit-text-stroke:0]" : undefined}>
                    {ch}
                  </span>
                ))}
              </span>
              <div className="relative mt-48 max-w-md md:mt-0 md:self-center">
                <p className="font-medium text-accent">{d.audience}</p>
                <h3 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-7xl">{d.title}</h3>
                <p className="mt-5 text-lg text-muted">{d.body}</p>
              </div>
            </article>
          ))}
        </div>

        <DayScene progress={progress} />
      </div>
    </section>
  );
}
