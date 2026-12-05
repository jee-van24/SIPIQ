"use client";
import { Canvas, useFrame, useThree, type CanvasProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import { BottleSvg } from "../BottleSvg";
import { Lights } from "./Bottle";

// Big retina/4K screens would otherwise render millions of extra pixels per canvas for no visible gain.
const MAX_PIXELS = 4_000_000;
// Phones have 3x screens but laptop-class GPUs at best: start at 1.5x and a smaller budget so scrolling stays smooth.
const PHONE = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
const START_DPR = PHONE ? 1.5 : 2;
const BUDGET = PHONE ? 1_500_000 : MAX_PIXELS;

/** Caps resolution to a pixel budget, then steps it down while the device can't hold ~45fps. */
function AdaptiveDpr() {
  const setDpr = useThree((s) => s.setDpr);
  const { width, height } = useThree((s) => s.size);
  const cap = useRef(START_DPR);
  const win = useRef({ t: -1, n: 0 }); // starts at -1 so the first second (shader compile) is ignored
  const apply = () => setDpr(Math.max(1, Math.min(window.devicePixelRatio, cap.current, Math.sqrt(BUDGET / (width * height)))));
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

/**
 * Compiles every shader in the background (KHR_parallel_shader_compile) and uploads textures as soon as the canvas
 * mounts, so a scene scrolling into view doesn't freeze for 50-170ms while its first frame compiles them.
 */
function Precompile({ onReady }: { onReady: (ready: boolean) => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera).then(() => {
      if (!alive) return;
      scene.traverse((o) => {
        for (const m of [(o as THREE.Mesh).material].flat())
          if (m) for (const v of Object.values(m)) if ((v as THREE.Texture | null)?.isTexture) gl.initTexture(v);
      });
      onReady(true);
    });
    return () => void (alive = false);
  }, [gl, scene, camera, onReady]);
  return null;
}

/** Canvas that only renders frames while on screen, with a flat SVG bottle when WebGL is unavailable. */
export function SceneCanvas({ children, className = "absolute inset-0", ...props }: CanvasProps & { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "400px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      <Canvas
        dpr={[1, START_DPR]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        frameloop={inView && ready ? "always" : "never"}
        fallback={<BottleSvg className="mx-auto h-full max-h-[70vh]" />}
        {...props}
      >
        <AdaptiveDpr />
        <Lights />
        {children}
        <Precompile onReady={setReady} />
      </Canvas>
    </div>
  );
}
