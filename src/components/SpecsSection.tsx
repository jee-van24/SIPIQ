"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SpecsScene } from "./three";
import { SPECS } from "@/lib/specs";

/**
 * Spec chapter: one big 3D bottle stays pinned while each spec's section scrolls past, and changes to tell the one
 * crossing mid-screen. After the last spec an outro puts the bottle back together.
 */
export function SpecsSection({ sizes }: { sizes?: ReactNode }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) =>
            e.isIntersecting &&
            setActive(Number((e.target as HTMLElement).dataset.index)),
        ),
      // A thin band across the middle of the viewport. On phones the pinned 3D panel covers the top half,
      // so the band sits lower: a spec turns active only once its heading is clear of the panel.
      { rootMargin: matchMedia("(min-width: 48rem)").matches ? "-45% 0px -45% 0px" : "-68% 0px -22% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="specs"
      aria-labelledby="specs-heading"
      className="mx-auto max-w-6xl px-6 pt-24"
    >
      <h2
        id="specs-heading"
        className="font-display text-4xl font-bold tracking-tight md:text-6xl"
      >
        The details
      </h2>
      <div className="mt-8 grid md:grid-cols-2 md:gap-12 [&>*]:min-w-0">
        <div className="sticky top-16 z-10 h-[36svh] bg-bg max-md:[mask-image:linear-gradient(to_bottom,black_82%,transparent)] md:h-[calc(100svh-4rem)] md:self-start md:bg-transparent">
          <SpecsScene active={active} />
        </div>
        <div>
          {SPECS.map((s, i) => (
            <article
              key={s.id}
              id={`spec-${s.id}`}
              data-index={i}
              ref={(el) => {
                items.current[i] = el;
              }}
              className={`flex min-h-[70svh] scroll-mt-24 flex-col justify-center py-12 transition-opacity duration-500 md:min-h-[85svh] ${i === active ? "opacity-100" : "opacity-35"}`}
            >
              <p className="font-medium text-accent">{s.label}</p>
              <h3 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-6xl">
                {s.highlight}
              </h3>
              {s.body.map((para) => (
                <p
                  key={para}
                  className="mt-5 max-w-lg text-lg text-muted md:text-xl"
                >
                  {para}
                </p>
              ))}
              {s.id === "capacity" && sizes}
            </article>
          ))}
          <article
            data-index={SPECS.length}
            ref={(el) => {
              items.current[SPECS.length] = el;
            }}
            className={`flex min-h-[70svh] flex-col justify-center py-12 transition-opacity duration-500 md:min-h-[85svh] ${active === SPECS.length ? "opacity-100" : "opacity-35"}`}
          >
            <p className="font-medium text-accent">All together</p>
            <h3 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-6xl">
              One bottle. Every sip counted.
            </h3>
            <p className="mt-5 max-w-lg text-lg text-muted md:text-xl">
              Everything above, packed into a bottle that just looks like a
              really good bottle.
            </p>
            <Link href="/shop/sipiq" className="btn mt-8 self-start px-7 py-4">
              Buy SIPIQ
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
