"use client";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import { Bottle } from "./Bottle";
import { SceneCanvas } from "./SceneCanvas";
import { colorways, setColorway, useColorway, type Colorway } from "@/lib/colorway";
import { heroLayout } from "@/lib/heroLayout";
import { pointer, prefersReducedMotion, setCursor } from "@/lib/pointer";

const ease = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);
const OFFSCREEN = 6;
const CAMERA_Z = 9;
const TAN_HALF_FOV = Math.tan((15 * Math.PI) / 180); // camera fov is 30°
const BOTTLE_HALF_H = 1.3; // half the bottle's height (foot to lid top), at scale 1
const indexOf = (c: Colorway) => colorways.findIndex((x) => x.id === c.id);

/**
 * Hero bottle: drops in on load, leans toward the cursor, spins when dragged (with momentum).
 * Picking a colour slides it out sideways; the same bottle in the new colour rolls in from the other side.
 */
function MainBottle({ cw }: { cw: Colorway }) {
  const g = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(cw);
  const spin = useRef({ angle: 0, vel: 0, drag: false, lastX: 0, drop: prefersReducedMotion() ? 0 : 1, t: 0 });
  const slide = useRef({ x: 0, v: 0, phase: "idle" as "idle" | "out" | "in", dir: 1, next: cw });

  // A new colour was chosen: head off-screen toward the side it came from in the swatch row.
  useEffect(() => {
    const sl = slide.current;
    sl.next = cw;
    if (cw.id === shown.id) return;
    sl.dir = indexOf(cw) > indexOf(shown) ? 1 : -1;
    sl.phase = prefersReducedMotion() ? "idle" : "out";
    if (sl.phase === "idle") setShown(cw);
  }, [cw, shown]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const s = spin.current;
      if (!s.drag) return;
      s.vel = (e.clientX - s.lastX) * 0.012;
      s.angle += s.vel;
      s.lastX = e.clientX;
    };
    const up = () => {
      spin.current.drag = false;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const s = spin.current;
    const sl = slide.current;
    s.t += dt;
    if (!s.drag) {
      s.angle += s.vel;
      s.vel *= 0.94;
    }
    s.drop += (0 - s.drop) * ease(dt, 2.6);

    if (sl.phase === "out") {
      sl.v -= sl.dir * 55 * dt; // accelerate away
      sl.x += sl.v * dt;
      if (Math.abs(sl.x) > OFFSCREEN) {
        setShown(sl.next); // swap colour while it is out of view
        sl.x = sl.dir * OFFSCREEN;
        sl.v = -sl.dir * 10;
        sl.phase = "in";
      }
    } else {
      sl.v += (-sl.x * 45 - sl.v * 8) * dt; // spring home with a small overshoot
      sl.x += sl.v * dt;
      if (sl.phase === "in" && Math.abs(sl.x) < 0.001 && Math.abs(sl.v) < 0.01) sl.phase = "idle";
    }

    const idle = prefersReducedMotion() ? 0 : Math.sin(s.t * 0.5) * 0.12;
    // Wide screens: stand in the gap between the two halves of the headline, sized to fit it.
    // Narrow screens (headline stacked): centred in the free band between headline and copy, sized to fit it,
    // so it never covers any text.
    const { width: vw, height: vh } = state.viewport;
    // Wide: between the top of the headline and the top of the copy, never lower, so short screens get a smaller
    // bottle rather than one that runs into the paragraph.
    const fitH = ((heroLayout.safeBottom - heroLayout.textTop) * vh) / (2 * BOTTLE_HALF_H);
    let baseX = (heroLayout.gapX - 0.5) * vw;
    let baseY = (0.5 - (heroLayout.textTop + heroLayout.safeBottom) / 2) * vh;
    let scale = Math.min(1, fitH, Math.max(0.6, heroLayout.gapW * vw * 0.85));
    if (heroLayout.stacked) {
      const mid = (heroLayout.safeTop + heroLayout.safeBottom) / 2;
      baseX = 0;
      baseY = (0.5 - mid) * vh;
      scale = Math.min(0.9, ((heroLayout.safeBottom - heroLayout.safeTop) * vh) / (2 * BOTTLE_HALF_H) * 0.92);
    }
    g.current!.position.set(sl.x + baseX, s.drop * 4 + baseY + Math.abs(sl.v) * 0.01, 0);
    g.current!.scale.setScalar(scale);
    g.current!.rotation.set(
      -pointer.y * 0.15,
      s.angle + pointer.x * 0.5 + idle - sl.x * 0.5, // turns as it travels
      -pointer.x * 0.06 + s.drop * 0.5 - sl.v * 0.035, // leans into the motion
    );
  });

  return (
    <group
      ref={g}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        Object.assign(spin.current, { drag: true, lastX: e.clientX });
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setCursor("grab");
      }}
      onPointerOut={() => setCursor(null)}
    >
      <Bottle
        color={shown.hex}
        accent={shown.accent}
        ink={shown.ink}
        tintSpeed={Infinity}
        screen={{ amount: "620 ml", tempC: 6, pct: 0.6 }}
      />
    </group>
  );
}

// Background bottles, two of each colorway. Tapping one switches the site to its colour.
// u = left/right across the view at that depth (-1..1), v = where in the free band (0 = just under the headline,
// 1 = just above the copy). Positions are worked out every frame from the measured layout, so a bottle never drifts
// behind the headline or the copy, whatever the screen size.
const BG: { u: number; v: number; z: number; cw: Colorway; phase: number }[] = [
  { u: -0.8, v: 0.25, z: -3, cw: colorways[1], phase: 0 },
  { u: -0.55, v: 0.9, z: -2.5, cw: colorways[3], phase: 2.1 },
  { u: 0.95, v: 0.1, z: -8, cw: colorways[0], phase: 0.7 },
  { u: -0.95, v: 0.6, z: -8, cw: colorways[2], phase: 3.2 },
  { u: 0.82, v: 0.6, z: -3.5, cw: colorways[2], phase: 1.3 },
  { u: 0.55, v: 0.15, z: -2.5, cw: colorways[0], phase: 4.1 },
  { u: -0.3, v: 0.4, z: -9, cw: colorways[3], phase: 2.6 },
  { u: 0.3, v: 0.95, z: -9, cw: colorways[1], phase: 5 },
];
const DRIFT = 0.2; // room for the float, the tilt and the cursor parallax

function BgBottle({ u, v, z, cw, phase }: (typeof BG)[number]) {
  const g = useRef<THREE.Group>(null);
  const st = useRef({ hover: false, spin: phase, bounce: 0, vel: 0, t: phase, scale: 0 });

  useFrame((state, dt) => {
    const s = st.current;
    s.t += dt;
    s.spin += dt * (s.hover ? 5 : 0.35);
    s.vel += (-s.bounce * 70 - s.vel * 7) * dt; // spring back after a tap
    s.bounce += s.vel * dt;

    // Visible area at this bottle's depth, then the free band between headline and copy at that depth.
    const halfH = (CAMERA_Z - z) * TAN_HALF_FOV;
    const halfW = (halfH * state.size.width) / state.size.height;
    const margin = (BOTTLE_HALF_H * 0.55 + DRIFT) / (2 * halfH);
    const top = heroLayout.safeTop + margin;
    const bottom = heroLayout.safeBottom - margin;
    const fits = bottom > top; // band too thin on this screen: hide rather than overlap text
    const f = top + v * (bottom - top);

    s.scale += ((fits ? (s.hover ? 0.55 : 0.45) : 0) - s.scale) * ease(dt, 8);
    g.current!.visible = s.scale > 0.01;
    g.current!.position.set(
      u * halfW * 0.9 + pointer.x * 0.15,
      (0.5 - f) * 2 * halfH + Math.sin(s.t * 0.7) * 0.06 + s.bounce + pointer.y * 0.05,
      z,
    );
    g.current!.rotation.set(0.2 * Math.sin(s.t * 0.5), s.spin, 0.12 * Math.cos(s.t * 0.6));
    g.current!.scale.setScalar(s.scale);
  });

  return (
    <group
      ref={g}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        st.current.hover = true;
        setCursor("pointer");
      }}
      onPointerOut={() => {
        st.current.hover = false;
        setCursor(null);
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        st.current.vel = 2.5;
        setColorway(cw.id);
      }}
    >
      <Bottle lite color={cw.hex} ink={cw.ink} />
    </group>
  );
}

export default function HeroScene() {
  const cw = useColorway();
  const bottles = window.innerWidth < 768 ? [BG[0], BG[2]] : BG; // phones: one each side of the main bottle
  return (
    <SceneCanvas camera={{ position: [0, 0, 9], fov: 30 }}>
      <MainBottle cw={cw} />
      {bottles.map((b) => (
        <BgBottle key={`${b.u}${b.z}`} {...b} />
      ))}
    </SceneCanvas>
  );
}
