"use client";
import { useEffect, useRef, useState } from "react";

/** Wipes its content in from left to right the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  // Observe an unclipped wrapper: a fully clipped element never reports as intersecting.
  return (
    <div ref={ref} className={className}>
      <div
        data-shown={shown}
        style={{ transitionDelay: `${delay}ms` }}
        className={`motion-safe:translate-x-0 motion-safe:[clip-path:inset(0_0_0_0)] motion-safe:transition-[clip-path,translate] motion-safe:duration-1000 motion-safe:ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:data-[shown=false]:translate-x-[-1.5rem] motion-safe:data-[shown=false]:[clip-path:inset(0_100%_0_0)]`}
      >
        {children}
      </div>
    </div>
  );
}
