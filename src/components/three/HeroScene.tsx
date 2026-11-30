"use client";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import { Bottle } from "./Bottle";
import { SceneCanvas } from "./SceneCanvas";
import { colorways, setColorway, useColorway, type Colorway } from "@/lib/colorway";
import { pointer, prefersReducedMotion, setCursorLabel } from "@/lib/pointer";

const ease = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);
const OFFSCREEN = 6;
const indexOf = (c: Colorway) => colorways.findIndex((x) => x.id === c.id);

/**
 * Hero bottle: drops in on load, leans toward the cursor, spins when dragged (with momentum).
 * Picking a colour slides it out sideways; the same bottle in the new colour rolls in from the other side.
 */
function MainBottle({ cw }: { cw: Colorway }) {
  const g = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(cw);
  // Portrait and near-square screens: smaller and off to the right so the bottle doesn't cover the copy.
  const portrait = useThree((s) => s.size.width < s.size.height * 1.25);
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

  useFrame((_, rawDt) => {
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
    g.current!.position.set(sl.x + (portrait ? 0.75 : 0), s.drop * 4 + (portrait ? 0.45 : 0.15) + Math.abs(sl.v) * 0.01, 0);
    g.current!.scale.setScalar(portrait ? 0.72 : 1);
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
        setCursorLabel("Drag");
      }}
      onPointerOut={() => setCursorLabel(null)}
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
const BG: { pos: [number, number, number]; cw: Colorway; phase: number }[] = [
  // Kept to the upper half and outer edges so they never sit behind the copy or the colour picker.
  { pos: [-4.1, 1.7, -3], cw: colorways[1], phase: 0 },
  { pos: [4.3, 0.4, -3.5], cw: colorways[2], phase: 1.3 },
  { pos: [-3.3, -0.3, -2], cw: colorways[3], phase: 2.1 },
  { pos: [3.5, 2.5, -2.5], cw: colorways[0], phase: 0.7 },
  { pos: [-7, 3, -8], cw: colorways[2], phase: 3.2 },
  { pos: [7.2, 3.2, -8], cw: colorways[3], phase: 2.6 },
  { pos: [-2, 3.6, -9], cw: colorways[0], phase: 4.1 },
  { pos: [7.8, -0.6, -9], cw: colorways[1], phase: 5 },
];
function BgBottle({ pos, cw, phase }: (typeof BG)[number]) {
  const g = useRef<THREE.Group>(null);
  const st = useRef({ hover: false, spin: phase, bounce: 0, vel: 0, t: phase, scale: 0.45 });
  const depth = 1 / -pos[2];

  useFrame((_, dt) => {
    const s = st.current;
    s.t += dt;
    s.spin += dt * (s.hover ? 5 : 0.35);
    s.vel += (-s.bounce * 70 - s.vel * 7) * dt; // spring back after a tap
    s.bounce += s.vel * dt;
    s.scale += ((s.hover ? 0.55 : 0.45) - s.scale) * ease(dt, 8);
    g.current!.position.set(
      pos[0] + pointer.x * depth * 3,
      pos[1] + Math.sin(s.t * 0.7) * 0.15 + s.bounce + pointer.y * depth * 1.5,
      pos[2],
    );
    g.current!.rotation.set(0.25 * Math.sin(s.t * 0.5), s.spin, 0.15 * Math.cos(s.t * 0.6));
    g.current!.scale.setScalar(s.scale);
  });

  return (
    <group
      ref={g}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        st.current.hover = true;
        setCursorLabel(cw.name);
      }}
      onPointerOut={() => {
        st.current.hover = false;
        setCursorLabel(null);
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        st.current.vel = 4;
        setColorway(cw.id);
      }}
    >
      <Bottle lite color={cw.hex} ink={cw.ink} />
    </group>
  );
}

export default function HeroScene() {
  const cw = useColorway();
  const bottles = window.innerWidth < 768 ? BG.slice(0, 4) : BG;
  return (
    <SceneCanvas camera={{ position: [0, 0, 9], fov: 30 }}>
      <MainBottle cw={cw} />
      {bottles.map((b) => (
        <BgBottle key={b.pos.join()} {...b} />
      ))}
    </SceneCanvas>
  );
}
