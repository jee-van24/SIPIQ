"use client";
import { useEffect, useRef, useState } from "react";
import { SpecsScene } from "./three";
import { SPECS } from "@/lib/specs";

/** Spec chapter: the 3D model stays pinned while each spec's section scrolls past; the one crossing mid-screen is shown. */
export function SpecsSection() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.index))),
      { rootMargin: "-45% 0px -45% 0px" }, // a thin band across the middle of the viewport
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="specs" aria-labelledby="specs-heading" className="mx-auto max-w-6xl px-6 pt-24">
      <h2 id="specs-heading" className="font-display text-4xl font-bold tracking-tight md:text-6xl">
        The details
      </h2>
      <div className="mt-8 grid md:grid-cols-2 md:gap-12">
        <div className="sticky top-16 z-10 h-[42svh] bg-bg md:h-[calc(100svh-4rem)] md:self-start">
          <SpecsScene active={active} />
        </div>
        <div>
          {SPECS.map((s, i) => (
            <article
              key={s.id}
              data-index={i}
              ref={(el) => {
                items.current[i] = el;
              }}
              className={`flex min-h-[70svh] flex-col justify-center py-12 transition-opacity duration-500 md:min-h-[85svh] ${i === active ? "opacity-100" : "opacity-35"}`}
            >
              <p className="font-medium text-accent">{s.label}</p>
              <h3 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-6xl">{s.highlight}</h3>
              <p className="mt-5 max-w-md text-lg text-muted">{s.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
