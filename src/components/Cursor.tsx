"use client";
import { useEffect, useRef } from "react";

const INTERACTIVE = "a,button,summary,label,select,input,[data-cursor]";
const DROP = "M12 1C12 1 3 12.5 3 20a9 9 0 0 0 18 0C21 12.5 12 1 12 1Z"; // bulb centre at (12, 20)

/**
 * Water-drop cursor. A small dot marks the exact pointer; a droplet trails it, leaning its tail away from the
 * direction of travel and stretching with speed. Over links and buttons it swells into a bubble, where there is
 * something to say it becomes a pill label, and each click leaves a ripple. Elements with data-magnetic lean toward
 * the pointer. Hidden by CSS on touch devices and with reduced motion.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const drop = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let x = -100, y = -100, rx = x, ry = y, vx = 0, vy = 0, rot = 0, raf = 0;
    let domLabel: string | null = null;
    let sceneLabel: string | null = null;
    let hovering = false;
    let magnet: HTMLElement | null = null;

    const render = () => {
      const label = sceneLabel ?? domLabel;
      root.current!.dataset.state = label ? "label" : hovering ? "hover" : "idle";
      text.current!.textContent = label ?? "";
    };

    // What's under the pointer decides the state. Re-run on scroll too: the page moves under a still cursor.
    const inspect = (el: Element | null) => {
      if (el?.tagName !== "CANVAS") sceneLabel = null; // 3D scenes never get "pointer out" when scrolled away
      const target = el?.closest(INTERACTIVE) as HTMLElement | null;
      hovering = !!target;
      domLabel = target?.dataset.cursor ?? null;

      const m = el?.closest("[data-magnetic]") as HTMLElement | null;
      if (magnet && magnet !== m) magnet.style.translate = "";
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.translate = `${(x - r.left - r.width / 2) * 0.25}px ${(y - r.top - r.height / 2) * 0.35}px`;
      }
      render();
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      inspect(e.target as Element);
    };
    const onLabel = (e: Event) => {
      sceneLabel = (e as CustomEvent<string | null>).detail;
      render();
    };
    const onLeave = () => {
      x = y = -100;
    };
    const onScroll = () => inspect(document.elementFromPoint(x, y));
    const onDown = (e: PointerEvent) => {
      [0, 120].forEach((delay) => {
        const ring = document.createElement("div");
        ring.className = "cursor-ripple";
        ring.style.left = `${e.clientX}px`;
        ring.style.top = `${e.clientY}px`;
        ring.style.animationDelay = `${delay}ms`;
        ring.addEventListener("animationend", () => ring.remove());
        root.current!.append(ring);
      });
    };

    const tick = () => {
      const nx = rx + (x - rx) * 0.2;
      const ny = ry + (y - ry) * 0.2;
      vx += (nx - rx - vx) * 0.3; // smoothed velocity
      vy += (ny - ry - vy) * 0.3;
      rx = nx;
      ry = ny;
      const speed = Math.hypot(vx, vy);
      const w = Math.min(1, speed / 10);
      // Tail points back along the path; drifts upright when still. Shortest-way angle blend avoids spins.
      const target = speed > 0.3 ? ((Math.atan2(vy, vx) * 180) / Math.PI - 90) * w : 0;
      rot += ((((target - rot + 540) % 360) - 180) * 0.25);
      drop.current!.style.transform = `translate3d(${rx}px,${ry}px,0) rotate(${rot}deg) scale(${1 - w * 0.18},${1 + w * 0.45})`;
      pill.current!.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      dot.current!.style.transform = `translate3d(${x}px,${y}px,0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("cursor-label", onLabel);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("cursor-label", onLabel);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={root} aria-hidden data-state="idle" className="cursor group pointer-events-none fixed inset-0 z-50">
      <div ref={drop} className="absolute top-0 left-0 origin-top-left">
        <svg
          viewBox="0 0 24 32"
          className="block h-8 w-6 origin-[50%_62.5%] -translate-x-1/2 -translate-y-[62.5%] text-accent transition-[scale,opacity] duration-300 ease-out group-data-[state=hover]:scale-[1.7] group-data-[state=label]:scale-0 group-data-[state=label]:opacity-0"
        >
          <path
            d={DROP}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={1.2}
            className="[fill-opacity:0.85] transition-[fill-opacity] duration-300 group-data-[state=hover]:[fill-opacity:0.18]"
          />
          <ellipse cx="8.5" cy="18" rx="1.6" ry="2.8" fill="#fff" opacity="0.55" />
        </svg>
      </div>
      <div ref={pill} className="absolute top-0 left-0">
        <span
          ref={text}
          className="block -translate-1/2 scale-0 rounded-full bg-accent px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-accent-fg opacity-0 transition-[scale,opacity] duration-300 ease-out group-data-[state=label]:scale-100 group-data-[state=label]:opacity-100"
        />
      </div>
      <div ref={dot} className="absolute top-0 left-0">
        <div className="size-1.5 -translate-1/2 rounded-full bg-fg" />
      </div>
    </div>
  );
}
