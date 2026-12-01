"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { WATER_BOTTOM, WATER_MAX, WATER_R, ease } from "./shared";

const BUBBLES = 28;
type Bubble = { x: number; y: number; z: number; size: number; speed: number; phase: number };
const spawn = (b: Partial<Bubble>, anywhere: boolean, top: number): Bubble => {
  const r = Math.sqrt(Math.random()) * (WATER_R - 0.05);
  const a = Math.random() * Math.PI * 2;
  return Object.assign(b, {
    x: Math.cos(a) * r,
    z: Math.sin(a) * r,
    y: anywhere ? WATER_BOTTOM + Math.random() * (top - WATER_BOTTOM) : WATER_BOTTOM + 0.02,
    size: 0.006 + Math.random() * 0.014,
    speed: 0.12 + Math.random() * 0.25,
    phase: Math.random() * 10,
  }) as Bubble;
};

// Scratch objects reused every frame.
const q = new THREE.Quaternion();
const up = new THREE.Vector3();
const m = new THREE.Matrix4();
const p = new THREE.Vector3();
const s = new THREE.Vector3();
const noRot = new THREE.Quaternion();
const clampSlope = (v: number) => Math.max(-0.6, Math.min(0.6, v));

const HEAT_GLOW = new THREE.Color("#ff7a3d");

/**
 * Water that stays level in world space: when the bottle tilts, the surface lags behind on a spring and sloshes.
 * Small waves ride on the surface (bigger after movement or a sip), and bubbles drift up from the bottom.
 */
/** `tint`: 0 = cold, 1 = hot; the water glows warmer as it heats up (used by the insulation demo). */
export function Water({ level, tint = 0 }: { level: number; tint?: number }) {
  const group = useRef<THREE.Group>(null);
  const side = useRef<THREE.CylinderGeometry>(null);
  const top = useRef<THREE.RingGeometry>(null);
  const bubbles = useRef<THREE.InstancedMesh>(null);
  const isTop = useRef<boolean[]>([]);
  const bubbleState = useRef<Bubble[]>([]);
  const sim = useRef({ t: 0, level, sx: 0, sz: 0, vx: 0, vz: 0, agit: 0, tint });
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Side wall: remember which vertices are on the top rim, and shade deeper blue toward the bottom.
  useEffect(() => {
    const g = side.current!;
    const pos = g.attributes.position;
    isTop.current = Array.from({ length: pos.count }, (_, i) => pos.getY(i) > 0);
    const colors = new Float32Array(pos.count * 3);
    const deep = new THREE.Color("#1d6fa8");
    const light = new THREE.Color("#9fe3f7");
    isTop.current.forEach((t, i) => (t ? light : deep).toArray(colors, i * 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  }, []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const st = sim.current;
    st.t += dt;
    const levelDelta = level - st.level;
    st.level += levelDelta * ease(dt, 3);
    st.tint += (tint - st.tint) * ease(dt, 4);
    mats.current.forEach((m) => m && (m.emissiveIntensity = st.tint * 1.4));
    const g = group.current!;
    g.visible = st.level > 0.004;
    if (!g.visible) return;
    // Skip the wave and bubble work while any parent is hidden (e.g. a spec scene that isn't showing).
    for (let o = g.parent; o; o = o.parent) if (!o.visible) return;

    // World "up" seen from inside the bottle → the slope a still water surface would have.
    g.getWorldQuaternion(q);
    up.set(0, 1, 0).applyQuaternion(q.invert());
    const tx = clampSlope(-up.x / up.y);
    const tz = clampSlope(-up.z / up.y);
    st.vx += ((tx - st.sx) * 55 - st.vx * 3.2) * dt; // under-damped spring = slosh
    st.vz += ((tz - st.sz) * 55 - st.vz * 3.2) * dt;
    st.sx += st.vx * dt;
    st.sz += st.vz * dt;
    st.agit = Math.min(1, st.agit * Math.exp(-dt * 1.2) + (Math.abs(st.vx) + Math.abs(st.vz)) * dt * 4 + Math.abs(levelDelta) * dt * 25);

    const amp = 0.004 + st.agit * 0.03;
    const base = WATER_BOTTOM + st.level * WATER_MAX;
    const t = st.t;
    const height = (x: number, z: number) =>
      Math.max(
        WATER_BOTTOM + 0.004,
        base + st.sx * x + st.sz * z + amp * (0.6 * Math.sin(5.2 * x + t * 2.1) + 0.5 * Math.sin(6.3 * z - t * 1.7) + 0.3 * Math.sin(9.5 * (x + z) + t * 3.4)),
      );

    // Surface ring lies in its own XY plane (mesh is rotated flat), so local z is height and world z is -local y.
    const tp = top.current!.attributes.position;
    for (let i = 0; i < tp.count; i++) tp.setZ(i, height(tp.getX(i), -tp.getY(i)));
    tp.needsUpdate = true;
    top.current!.computeVertexNormals();

    const sp = side.current!.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setY(i, isTop.current[i] ? height(sp.getX(i), sp.getZ(i)) : WATER_BOTTOM);
    sp.needsUpdate = true;

    const bs = bubbleState.current;
    if (!bs.length) for (let i = 0; i < BUBBLES; i++) bs.push(spawn({}, true, base));
    const im = bubbles.current!;
    bs.forEach((b, i) => {
      b.y += b.speed * dt * (1 + st.agit * 2);
      b.x += Math.sin(t * 3 + b.phase) * 0.03 * dt;
      if (b.y > height(b.x, b.z) - b.size) spawn(b, false, base);
      m.compose(p.set(b.x, b.y, b.z), noRot, s.setScalar(b.size));
      im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <mesh renderOrder={1}>
        <cylinderGeometry ref={side} args={[WATER_R, WATER_R, 1, 64, 1, true]} />
        <meshPhysicalMaterial ref={(m) => { mats.current[0] = m; }} emissive={HEAT_GLOW} emissiveIntensity={0} vertexColors transparent opacity={0.62} roughness={0.08} clearcoat={1} envMapIntensity={1.4} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} renderOrder={2}>
        <ringGeometry ref={top} args={[0.0001, WATER_R, 64, 10]} />
        <meshPhysicalMaterial ref={(m) => { mats.current[1] = m; }} emissive={HEAT_GLOW} emissiveIntensity={0} color="#b6ecfb" transparent opacity={0.72} roughness={0.03} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={2} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={WATER_BOTTOM}>
        <circleGeometry args={[WATER_R, 48]} />
        <meshStandardMaterial ref={(m) => { mats.current[2] = m; }} emissive={HEAT_GLOW} emissiveIntensity={0} color="#1d6fa8" transparent opacity={0.6} />
      </mesh>
      <instancedMesh ref={bubbles} args={[undefined, undefined, BUBBLES]} renderOrder={3}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.55} roughness={0} clearcoat={1} envMapIntensity={2} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
