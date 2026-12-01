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
      progress.current = p;
      if (track.current) track.current.style.transform = `translate3d(${-p * LAST * 100}vw,0,0)`;
      setActive(Math.round(p * LAST));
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
    <section ref={section} id="day" className="relative h-[400vh]" aria-labelledby="day-heading">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={track} className="flex h-full will-change-transform" style={{ width: `${DAY.length * 100}vw` }}>
          {DAY.map((d, i) => (
            <article key={d.time} aria-hidden={i !== active} className="relative flex h-full w-screen shrink-0 px-6 md:px-12">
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
              <div className="relative mt-40 max-w-md md:mt-0 md:self-center">
                <p className="font-medium text-accent">{d.audience}</p>
                <h3 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-7xl">{d.title}</h3>
                <p className="mt-5 text-lg text-muted">{d.body}</p>
              </div>
            </article>
          ))}
        </div>

        <DayScene progress={progress} />

        <div className="absolute top-20 right-6 left-6 flex flex-wrap items-baseline justify-between gap-4 md:right-12 md:left-12">
          <h2 id="day-heading" className="font-display text-2xl font-bold tracking-tight">
            A day with {brand.name}
          </h2>
          <nav aria-label="Moments of the day" className="flex gap-5 text-sm">
            {DAY.map((d, i) => (
              <button
                key={d.time}
                onClick={() => goTo(i)}
                aria-current={i === active}
                className={`border-b-2 pb-1 tabular-nums transition-colors ${i === active ? "border-accent text-fg" : "border-transparent text-muted"}`}
              >
                {d.time}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
