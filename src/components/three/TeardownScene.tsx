"use client";
import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import * as THREE from "three";
import { Bottle } from "./Bottle";
import { SceneCanvas } from "./SceneCanvas";
import { smooth } from "./shared";
import { useColorway } from "@/lib/colorway";
import { pointer } from "@/lib/pointer";

/*
 * Where the camera looks at each point of the teardown (scroll progress), and how close it is. Each shot centres on
 * the part that has just come off, at the spot the part timeline in Bottle.tsx moves it to: lid, screen, chip,
 * battery, the opened vacuum walls, the sensor inside, then back out to the whole bottle.
 */
const SHOTS: { at: number; look: [number, number, number]; dist: number }[] = [
  { at: 0, look: [0, 0.1, 0], dist: 6.6 },
  { at: 0.06, look: [0, 0.1, 0], dist: 6.6 },
  { at: 0.15, look: [0, 2.75, 0], dist: 2.3 }, // lid
  { at: 0.25, look: [0, 2.37, 0.5], dist: 1.7 }, // screen
  { at: 0.33, look: [0, 1.88, 0], dist: 1.8 }, // chip
  { at: 0.43, look: [0.62, 1.5, 0.15], dist: 1.6 }, // battery
  { at: 0.56, look: [0, 0.2, 0], dist: 5.4 }, // vacuum walls swing open
  { at: 0.7, look: [0, 0, 0], dist: 2.9 }, // level sensor inside
  { at: 0.76, look: [0, 0, 0], dist: 2.9 },
  { at: 0.92, look: [0, 0.1, 0], dist: 6.6 }, // back together
  { at: 1, look: [0, 0.1, 0], dist: 6.6 },
];
const look = new THREE.Vector3();
const a = new THREE.Vector3();
const b = new THREE.Vector3();
function shotAt(p: number) {
  const i = Math.max(0, SHOTS.findLastIndex((s) => s.at <= p));
  const s0 = SHOTS[i];
  const s1 = SHOTS[Math.min(i + 1, SHOTS.length - 1)];
  const k = s1 === s0 ? 0 : smooth(s0.at, s1.at, p);
  look.copy(a.fromArray(s0.look)).lerp(b.fromArray(s1.look), k);
  return s0.dist + (s1.dist - s0.dist) * k;
}

/** Flies the camera to the part being taken off, and turns the bottle gently with the pointer. */
function Rig({ progress, children }: { progress: RefObject<number>; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const cam = useRef({ look: new THREE.Vector3(0, 0.1, 0), dist: 6.6 });
  useFrame(({ camera }, dt) => {
    const r = g.current!.rotation;
    const k = 1 - Math.exp(-dt * 4);
    r.y += (-0.3 + pointer.x * 0.2 - r.y) * k;
    r.x += (0.08 - pointer.y * 0.06 - r.x) * k;
    const dist = shotAt(progress.current);
    g.current!.localToWorld(look); // the part's spot, turned with the bottle
    cam.current.look.lerp(look, k);
    cam.current.dist += (dist - cam.current.dist) * k;
    const c = cam.current;
    // fov is vertical: on a tall phone screen the sides get cut, so back off until the shot is as wide as on a laptop.
    const d = c.dist * Math.max(1, 0.8 / (camera as THREE.PerspectiveCamera).aspect);
    camera.position.set(c.look.x, c.look.y + 0.15 * d * 0.15, c.look.z + d);
    camera.lookAt(c.look);
  });
  return <group ref={g}>{children}</group>;
}

export default function TeardownScene({ progress }: { progress: RefObject<number> }) {
  const cw = useColorway();
  return (
    <SceneCanvas camera={{ position: [0, 0.2, 6.6], fov: 32 }}>
      <Rig progress={progress}>
        <Bottle color={cw.hex} accent={cw.accent} ink={cw.ink} explode={progress} level={0.7} screen={{ amount: "520 ml", tempC: 6, pct: 0.72 }} />
      </Rig>
    </SceneCanvas>
  );
}
