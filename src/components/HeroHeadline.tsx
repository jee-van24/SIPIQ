"use client";
import { useEffect, useRef } from "react";
import { heroLayout } from "@/lib/heroLayout";

const GAP = 0.17; // share of the width left open for the bottle
const MIN_GAP_PX = 150;
const MAX_FONT_PX = 240;

/**
 * "Every sip" pinned to the left edge, "accounted for." to the right edge, sized so together they span the full
 * width with a gap for the bottle. Measures where the words land and hands that to the 3D scene (heroLayout).
 * Uses offset* (layout) sizes, not getBoundingClientRect, so the entrance slide-in doesn't skew the measurement.
 */
export function HeroHeadline({ bottomId }: { bottomId: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const h1 = ref.current!;
    const [a, b] = Array.from(h1.children) as HTMLElement[];
    const fit = () => {
      if (!h1.isConnected) return; // a late fonts.ready / resize after leaving the page
      const stacked = !window.matchMedia("(min-width: 768px)").matches;
      const avail = h1.clientWidth;
      h1.style.fontSize = "100px";
      const words = stacked ? Math.max(a.offsetWidth, b.offsetWidth) : a.offsetWidth + b.offsetWidth;
      const room = stacked ? avail : avail - Math.max(avail * GAP, MIN_GAP_PX);
      h1.style.fontSize = `${Math.min((100 * room) / words, MAX_FONT_PX)}px`;

      const frame = h1.offsetParent as HTMLElement; // the full-size hero overlay
      const bottom = document.getElementById(bottomId)!;
      // The spans' offsetParent is the overlay too (the h1 isn't positioned), so these are already frame-relative.
      const gapLeft = a.offsetLeft + a.offsetWidth;
      const gapRight = b.offsetLeft;
      Object.assign(heroLayout, {
        stacked,
        gapX: stacked ? 0.5 : (gapLeft + gapRight) / 2 / frame.clientWidth,
        gapW: stacked ? 0 : (gapRight - gapLeft) / frame.clientWidth,
        textTop: h1.offsetTop / frame.clientHeight,
        safeTop: (h1.offsetTop + h1.offsetHeight + 16) / frame.clientHeight,
        safeBottom: (bottom.offsetTop - 16) / frame.clientHeight,
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(h1);
    document.fonts.ready.then(fit);
    return () => ro.disconnect();
  }, [bottomId]);

  return (
    <h1
      ref={ref}
      className="flex flex-col items-start font-display text-[clamp(2.75rem,7vw,9rem)] leading-[0.95] font-extrabold tracking-[-0.04em] whitespace-nowrap md:flex-row md:items-baseline md:justify-between"
    >
      <span className="motion-safe:animate-split-left">Every sip</span>{" "}
      <span className="motion-safe:animate-split-right">accounted for.</span>
    </h1>
  );
}
