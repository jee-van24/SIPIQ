"use client";
import { useFrame } from "@react-three/fiber";
import { createContext, useContext, useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Bottle } from "./Bottle";
import { Battery } from "./Internals";
import { Shadow } from "./Props";
import { Water } from "./Water";
import { geo, smooth } from "./shared";
import type { Colorway } from "@/lib/colorway";

// One model per spec. Each only animates while its spec is on screen, and restarts its animation when it comes back.
type ModelProps = { active: boolean; cw: Colorway };
const FLOOR = -1.35;
const overshoot = (k: number) => 1 + 1.6 * (k - 1) ** 3 + 0.6 * (k - 1) ** 2;

/**
 * True while this model's slot is on screen, including while it is sliding out. Models keep animating until they are
 * fully gone, so the outgoing one never freezes mid-transition. Provided by the Slot in SpecsScene.
 */
export const LiveContext = createContext<RefObject<boolean>>({ current: true });
const useLive = () => useContext(LiveContext);

/** Restartable clock: counts seconds while active, resets to 0 each time it becomes active. */
function useClockRef(active: boolean) {
  const tRef = useRef(0);
  useEffect(() => {
    if (active) tRef.current = 0;
  }, [active]);
  return tRef;
}

/** Steps through a list of values on a timer while active (drives lid screens and water levels). */
function useTicker<T>(active: boolean, values: readonly T[], ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setI((n) => (n + 1) % values.length), ms);
    return () => clearInterval(id);
  }, [active, values.length, ms]);
  return values[i];
}

/* Capacity: the three sizes grow up out of the floor, one after another. */
const SIZES = [
  { label: "500 ml", s: 0.6, x: -1.05 },
  { label: "750 ml", s: 0.7, x: 0 },
  { label: "1 L", s: 0.8, x: 1.1 },
];
export function CapacityModel({ active, cw }: ModelProps) {
  const live = useLive();
  const groups = useRef<(THREE.Group | null)[]>([]);
  const tRef = useClockRef(active);
  useFrame((_, dt) => {
    if (!live.current) return;
    tRef.current += dt;
    SIZES.forEach((c, i) => {
      const g = groups.current[i];
      if (!g) return;
      const k = overshoot(smooth(i * 0.25, i * 0.25 + 0.8, tRef.current));
      const sy = Math.max(0.001, c.s * k);
      g.scale.set(c.s, sy, c.s);
      g.position.set(c.x, FLOOR + 1.25 * sy, 0); // base stays on the floor while it grows
      g.rotation.y = 0.5 + tRef.current * 0.2 * (i % 2 ? -1 : 1);
    });
  });
  return (
    <>
      {SIZES.map((c, i) => (
        <group key={c.label}>
          <group
            ref={(g) => {
              groups.current[i] = g;
            }}
          >
            <Bottle color={cw.hex} accent={cw.accent} ink={cw.ink} screen={{ amount: c.label, tempC: 4, pct: 0.5 }} />
          </group>
          <Shadow position={[c.x, FLOOR + 0.001, 0]} scale={c.s} />
        </group>
      ))}
    </>
  );
}

/* Insulation: cutaway of both walls with the vacuum glowing between them; outside heat bounces off. */
const HEAT = 42;
type Heat = { a: number; y: number; r: number; v: number; out: boolean };
const heatMatrix = new THREE.Matrix4();
const noRot = new THREE.Quaternion();
const hp = new THREE.Vector3();
const hs = new THREE.Vector3();
export function InsulationModel({ active, cw }: ModelProps) {
  const live = useLive();
  const group = useRef<THREE.Group>(null);
  const gap = useRef<THREE.MeshBasicMaterial>(null);
  const heat = useRef<THREE.InstancedMesh>(null);
  const parts = useRef<Heat[]>([]);
  const tRef = useClockRef(active);
  useFrame((_, rawDt) => {
    if (!live.current) return;
    const dt = Math.min(rawDt, 1 / 30);
    tRef.current += dt;
    group.current!.rotation.y = -0.35 + Math.sin(tRef.current * 0.4) * 0.15;
    gap.current!.opacity = 0.18 + 0.12 * Math.sin(tRef.current * 3);
    const ps = parts.current;
    if (!ps.length)
      for (let i = 0; i < HEAT; i++) ps.push({ a: Math.random() * Math.PI * 2, y: -1 + Math.random() * 1.8, r: 1 + Math.random() * 1.6, v: 0.8 + Math.random() * 0.6, out: false });
    ps.forEach((p, i) => {
      p.r += (p.out ? p.v : -p.v) * dt;
      if (!p.out && p.r < 0.56) p.out = true; // hits the outer wall and bounces back
      if (p.out && p.r > 2.6) Object.assign(p, { r: 2.6, out: false, a: Math.random() * Math.PI * 2, y: -1 + Math.random() * 1.8 });
      const size = p.out ? Math.max(0, 0.035 * (1 - (p.r - 0.56) / 1.2)) : 0.035;
      heatMatrix.compose(hp.set(Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r), noRot, hs.setScalar(size));
      heat.current!.setMatrixAt(i, heatMatrix);
    });
    heat.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={group}>
      <mesh geometry={geo.shellCut}>
        <meshPhysicalMaterial color={cw.hex} roughness={0.5} clearcoat={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.gap}>
        <meshBasicMaterial ref={gap} color={cw.accent} transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh geometry={geo.inner}>
        <meshStandardMaterial color="#c9ced4" metalness={1} roughness={0.22} side={THREE.DoubleSide} />
      </mesh>
      <Water level={0.72} />
      <mesh geometry={geo.cap} position-y={1.17}>
        <meshStandardMaterial color="#1d2126" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh geometry={geo.loop} position-y={1.34}>
        <meshPhysicalMaterial color={cw.hex} roughness={0.5} />
      </mesh>
      <mesh geometry={geo.base} position-y={-1.225}>
        <meshStandardMaterial color="#1d2126" roughness={0.6} />
      </mesh>
      <instancedMesh ref={heat} args={[undefined, undefined, HEAT]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial color="#ff8a5c" toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/* Material: the powder coat dissolves to bare brushed steel and back, while the bottle turns to catch the light. */
const FINISH = [0, 1, 1, 0] as const;
export function MaterialModel({ active, cw }: ModelProps) {
  const live = useLive();
  const g = useRef<THREE.Group>(null);
  const tRef = useClockRef(active);
  const finish = useTicker(active, FINISH, 1400);
  useFrame((_, dt) => {
    if (!live.current) return;
    tRef.current += dt;
    g.current!.rotation.set(0.12, tRef.current * 0.6, 0);
  });
  return (
    <group ref={g}>
      <Bottle color={cw.hex} accent={cw.accent} ink={cw.ink} finish={finish} screen={{ amount: "18/8", tempC: 4, pct: 1 }} />
    </group>
  );
}

/* Sensor: see-through bottle; sips lower the water step by step, pads under the water light up, then a refill. */
const LEVELS = [0.92, 0.78, 0.64, 0.5, 0.36, 0.92] as const;
export function SensorModel({ active, cw }: ModelProps) {
  const live = useLive();
  const g = useRef<THREE.Group>(null);
  const tRef = useClockRef(active);
  const level = useTicker(active, LEVELS, 1300);
  useFrame((_, dt) => {
    if (!live.current) return;
    tRef.current += dt;
    g.current!.rotation.set(0.05, -0.25 + Math.sin(tRef.current * 0.5) * 0.2, Math.sin(tRef.current * 0.9) * 0.04);
  });
  const sips = LEVELS.indexOf(level);
  return (
    <group ref={g}>
      <Bottle glass color={cw.hex} accent={cw.accent} ink={cw.ink} level={level} screen={{ amount: `${Math.round(level * 750)} ml`, tempC: 4, pct: 0.3 + sips * 0.12 }} />
    </group>
  );
}

/* Display: the camera pushes in on the lid while the goal bar counts up to "goal reached". */
const PCTS = [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1, 1, 1] as const;
export function DisplayModel({ active, cw }: ModelProps) {
  const live = useLive();
  const g = useRef<THREE.Group>(null);
  const tRef = useClockRef(active);
  const pct = useTicker(active, PCTS, 450);
  useFrame((_, dt) => {
    if (!live.current) return;
    tRef.current += dt;
    const k = smooth(0, 1.4, tRef.current);
    const s = 1 + k * 1.6;
    g.current!.scale.setScalar(s);
    g.current!.position.y = -k * 1.65 * s * 0.6;
    g.current!.rotation.set(0.15 * k, Math.sin(tRef.current * 0.6) * 0.18, 0);
  });
  return (
    <group ref={g}>
      <Bottle color={cw.hex} accent={cw.accent} ink={cw.ink} screen={{ amount: `${Math.round(750 - pct * 520)} ml`, tempC: 6, pct }} />
    </group>
  );
}

/* Battery: the cell, with the magnetic cable that swings in, snaps on with a bounce, then lets go. */
export function BatteryModel({ active, cw }: ModelProps) {
  const live = useLive();
  const cell = useRef<THREE.Group>(null);
  const plug = useRef<THREE.Group>(null);
  const spark = useRef<THREE.Mesh>(null);
  const tRef = useClockRef(active);
  const st = useRef({ x: 2.4, v: 0 });
  useFrame((_, rawDt) => {
    if (!live.current) return;
    const dt = Math.min(rawDt, 1 / 30);
    tRef.current += dt;
    const phase = tRef.current % 3.6;
    const contact = 0.2;
    const target = phase < 2.6 ? contact : 2.4;
    const s = st.current;
    s.v += ((target - s.x) * 90 - s.v * 9) * dt; // magnetic snap with a little bounce
    s.x += s.v * dt;
    plug.current!.position.x = s.x;
    const attached = Math.abs(s.x - contact) < 0.05 && phase < 2.6;
    spark.current!.scale.setScalar(attached ? 0.08 + Math.sin(tRef.current * 14) * 0.03 : 0.0001);
    cell.current!.rotation.y = -0.5 + Math.sin(tRef.current * 0.5) * 0.2;
  });
  return (
    <group>
      <group ref={cell} position-x={-0.3} scale={4}>
        <Battery accent={cw.accent} />
      </group>
      <group ref={plug} position-y={0.1}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.13, 0.13, 0.09, 32]} />
          <meshStandardMaterial color="#1d2126" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh rotation-z={Math.PI / 2} position-x={-0.05}>
          <torusGeometry args={[0.1, 0.012, 8, 32]} />
          <meshBasicMaterial color={cw.accent} toneMapped={false} />
        </mesh>
        <mesh rotation-z={Math.PI / 2} position-x={1.05}>
          <cylinderGeometry args={[0.035, 0.035, 2, 12]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.6} />
        </mesh>
      </group>
      <mesh ref={spark} position={[0.14, 0.1, 0]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color={cw.accent} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* Water resistance: rain falls on the bottle and splashes off the lid, shoulders and floor. */
const DROPS = 70;
type Drop = { x: number; y: number; z: number; vx: number; vy: number; vz: number; splash: number };
const dropMatrix = new THREE.Matrix4();
const dq = new THREE.Quaternion();
const dp = new THREE.Vector3();
const ds = new THREE.Vector3();
const surfaceAt = (r: number) => (r < 0.38 ? 1.36 : r < 0.5 ? 0.9 : FLOOR);
const respawn = (d: Partial<Drop>, high: boolean): Drop => {
  const r = Math.sqrt(Math.random()) * 0.95;
  const a = Math.random() * Math.PI * 2;
  return Object.assign(d, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 2.4 + Math.random() * (high ? 3 : 1), vx: 0, vy: -4 - Math.random() * 2, vz: 0, splash: 0 }) as Drop;
};
export function SplashModel({ active, cw }: ModelProps) {
  const live = useLive();
  const drops = useRef<THREE.InstancedMesh>(null);
  const bottle = useRef<THREE.Group>(null);
  const state = useRef<Drop[]>([]);
  const tRef = useClockRef(active);
  useFrame((_, rawDt) => {
    if (!live.current) return;
    const dt = Math.min(rawDt, 1 / 30);
    tRef.current += dt;
    bottle.current!.rotation.y = 0.4 + Math.sin(tRef.current * 0.4) * 0.25;
    const ds_ = state.current;
    if (!ds_.length) for (let i = 0; i < DROPS; i++) ds_.push(respawn({}, true));
    ds_.forEach((d, i) => {
      d.vy -= 9 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      const r = Math.hypot(d.x, d.z);
      if (!d.splash && d.y < surfaceAt(r)) {
        // burst into a small outward bounce
        const a = Math.atan2(d.z, d.x) + (Math.random() - 0.5);
        Object.assign(d, { y: surfaceAt(r), vy: 1 + Math.random() * 1.4, vx: Math.cos(a) * (0.5 + Math.random()), vz: Math.sin(a) * (0.5 + Math.random()), splash: 0.001 });
      }
      if (d.splash) d.splash += dt;
      if (d.splash > 0.45 || d.y < FLOOR - 0.2) respawn(d, false);
      const fade = d.splash ? 1 - d.splash / 0.45 : 1;
      dropMatrix.compose(dp.set(d.x, d.y, d.z), dq, d.splash ? ds.setScalar(0.022 * fade) : ds.set(0.016, 0.055, 0.016));
      drops.current!.setMatrixAt(i, dropMatrix);
    });
    drops.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <group ref={bottle}>
        <Bottle color={cw.hex} accent={cw.accent} ink={cw.ink} screen={{ amount: "IPX6", tempC: 4, pct: 1 }} />
      </group>
      <Shadow position-y={FLOOR + 0.12} />
      <instancedMesh ref={drops} args={[undefined, undefined, DROPS]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhysicalMaterial color="#a8e4f7" transparent opacity={0.75} roughness={0} clearcoat={1} envMapIntensity={2} />
      </instancedMesh>
    </group>
  );
}
