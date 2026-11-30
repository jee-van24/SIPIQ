"use client";
import { Canvas, useFrame, useThree, type CanvasProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { BottleSvg } from "../BottleSvg";
import { Lights } from "./Bottle";

// Big retina/4K screens would otherwise render millions of extra pixels per canvas for no visible gain.
const MAX_PIXELS = 4_000_000;

/** Caps resolution to a pixel budget, then steps it down while the device can't hold ~45fps. */
function AdaptiveDpr() {
  const setDpr = useThree((s) => s.setDpr);
  const { width, height } = useThree((s) => s.size);
  const cap = useRef(2);
  const win = useRef({ t: -1, n: 0 }); // starts at -1 so the first second (shader compile) is ignored
  const apply = () => setDpr(Math.max(1, Math.min(window.devicePixelRatio, cap.current, Math.sqrt(MAX_PIXELS / (width * height)))));
  useEffect(apply, [width, height]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, dt) => {
    const w = win.current;
    if (dt > 0.25) return void Object.assign(w, { t: -1, n: 0 }); // tab was hidden or canvas paused: restart the window
    w.t += dt;
    w.n++;
    if (w.t < 1) return;
    if (w.n / w.t < 45 && cap.current > 1) {
      cap.current = Math.max(1, cap.current - 0.25);
      apply();
    }
    Object.assign(w, { t: 0, n: 0 });
  });
  return null;
}

/** Canvas that only renders frames while on screen, with a flat SVG bottle when WebGL is unavailable. */
export function SceneCanvas({ children, className = "absolute inset-0", ...props }: CanvasProps & { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "400px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      <Canvas
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        frameloop={inView ? "always" : "never"}
        fallback={<BottleSvg className="mx-auto h-full max-h-[70vh]" />}
        {...props}
      >
        <AdaptiveDpr />
        <Lights />
        {children}
      </Canvas>
    </div>
  );
}
