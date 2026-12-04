"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DisplayDemo, InsulationDemo, MaterialDemo, SensorDemo } from "./SpecDemos";
import { SpecsScene } from "./three";
import { SPECS, type SpecControls } from "@/lib/specs";

const START: SpecControls = {
  insulation: { mode: "cold", hours: 0 },
  material: { finish: null },
  sensor: { ml: null, walk: 0, pct: 0 },
  display: null,
};

/**
 * Spec chapter: one big 3D bottle stays pinned while each spec's section scrolls past, and changes to tell the one
 * crossing mid-screen. Some specs have controls that drive it, placed right under the opening paragraph. After the
 * last spec an outro puts the bottle back together.
 */
export function SpecsSection() {
  const [active, setActive] = useState(0);
  const [ctl, setCtl] = useState(START);
  const items = useRef<(HTMLElement | null)[]>([]);
  // Each setter replaces one spec's slice only, so the other models keep their props and don't re-render.
  const set = useMemo(() => {
    const one = <K extends keyof SpecControls>(k: K) => (v: SpecControls[K]) => setCtl((c) => ({ ...c, [k]: v }));
    return { insulation: one("insulation"), material: one("material"), sensor: one("sensor"), display: one("display") };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.index))),
      { rootMargin: "-45% 0px -45% 0px" }, // a thin band across the middle of the viewport
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const demo = (id: string, i: number) => {
    const a = i === active;
    if (id === "insulation") return <InsulationDemo value={ctl.insulation} set={set.insulation} active={a} />;
    if (id === "material") return <MaterialDemo value={ctl.material} set={set.material} active={a} />;
    if (id === "sensor") return <SensorDemo value={ctl.sensor} set={set.sensor} active={a} />;
    if (id === "display") return <DisplayDemo value={ctl.display} set={set.display} active={a} />;
  };

  return (
    <section id="specs" aria-labelledby="specs-heading" className="mx-auto max-w-6xl px-6 pt-24">
      <h2 id="specs-heading" className="font-display text-4xl font-bold tracking-tight md:text-6xl">
        The details
      </h2>
      <div className="mt-8 grid md:grid-cols-2 md:gap-12 [&>*]:min-w-0">
        <div className="sticky top-16 z-10 h-[42svh] bg-bg md:h-[calc(100svh-4rem)] md:self-start md:bg-transparent">
          <SpecsScene active={active} ctl={ctl} />
        </div>
        <div>
          {SPECS.map((s, i) => {
            const controls = demo(s.id, i);
            return (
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
                <h3 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-6xl">{s.highlight}</h3>
                <p className="mt-5 max-w-lg text-lg text-muted md:text-xl">{s.body[0]}</p>
                {controls && <div className="mt-8 max-w-lg">{controls}</div>}
                {s.body.slice(1).map((para) => (
                  <p key={para} className="mt-5 max-w-lg text-lg text-muted md:text-xl">
                    {para}
                  </p>
                ))}
              </article>
            );
          })}
          <article
            data-index={SPECS.length}
            ref={(el) => {
              items.current[SPECS.length] = el;
            }}
            className={`flex min-h-[70svh] flex-col justify-center py-12 transition-opacity duration-500 md:min-h-[85svh] ${active === SPECS.length ? "opacity-100" : "opacity-35"}`}
          >
            <p className="font-medium text-accent">All together</p>
            <h3 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-6xl">One bottle. Every sip counted.</h3>
            <p className="mt-5 max-w-lg text-lg text-muted md:text-xl">Everything above, packed into a bottle that just looks like a really good bottle.</p>
            <Link href="/shop/sipiq" className="btn mt-8 self-start px-7 py-4">
              Buy SIPIQ
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
