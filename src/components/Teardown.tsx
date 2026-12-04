"use client";
import { useEffect, useRef } from "react";
import { TeardownScene } from "./three";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** No words here: scrolling takes the bottle apart, and the camera flies in to each part as it comes off. */
export function Teardown() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      // React detaches refs before it removes this listener when the page changes, so a late scroll can find no section.
      if (!section.current) return;
      const r = section.current.getBoundingClientRect();
      progress.current = clamp01(-r.top / (r.height - window.innerHeight));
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
      </div>
    </section>
  );
}
