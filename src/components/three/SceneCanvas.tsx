"use client";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { BottleSvg } from "../BottleSvg";
import { Lights } from "./Bottle";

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
        gl={{ alpha: true, antialias: true }}
        frameloop={inView ? "always" : "never"}
        fallback={<BottleSvg className="mx-auto h-full max-h-[70vh]" />}
        {...props}
      >
        <Lights />
        {children}
      </Canvas>
    </div>
  );
}
