"use client";
import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";

// Simple lifestyle props built from primitives, so the "day" scenes need no model files.

let shadowTex: THREE.CanvasTexture | null = null;
const softShadow = () => {
  if (shadowTex) return shadowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,0.38)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return (shadowTex = new THREE.CanvasTexture(c));
};

/** Soft contact shadow on the floor. */
export function Shadow(props: ThreeElements["mesh"]) {
  return (
    <mesh rotation-x={-Math.PI / 2} {...props}>
      <planeGeometry args={[1.6, 1.6]} />
      <meshBasicMaterial map={softShadow()} transparent depthWrite={false} />
    </mesh>
  );
}

const METAL = { metalness: 0.7, roughness: 0.25 } as const;

export function Stopwatch({ accent }: { accent: string }) {
  return (
    <group>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.42, 0.42, 0.12, 48]} />
        <meshStandardMaterial color="#e9edf2" {...METAL} />
      </mesh>
      <mesh position-z={0.061}>
        <circleGeometry args={[0.36, 48]} />
        <meshStandardMaterial color="#0b1220" roughness={0.4} />
      </mesh>
      <mesh position-z={0.066} rotation-z={Math.PI / 2}>
        <torusGeometry args={[0.29, 0.025, 8, 48, Math.PI * 1.35]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <mesh position={[0.07, 0.1, 0.07]} rotation-z={-0.6}>
        <boxGeometry args={[0.025, 0.26, 0.01]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position-y={0.5}>
        <cylinderGeometry args={[0.06, 0.06, 0.1, 16]} />
        <meshStandardMaterial color="#c9ced4" {...METAL} />
      </mesh>
    </group>
  );
}

export function Laptop({ accent }: { accent: string }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.2, 0.05, 0.8]} />
        <meshStandardMaterial color="#c9ced4" {...METAL} />
      </mesh>
      <group position={[0, 0.025, -0.4]} rotation-x={-0.25}>
        <mesh position-y={0.4}>
          <boxGeometry args={[1.2, 0.8, 0.04]} />
          <meshStandardMaterial color="#b9bfc6" {...METAL} />
        </mesh>
        <mesh position={[0, 0.4, 0.021]}>
          <planeGeometry args={[1.1, 0.7]} />
          <meshBasicMaterial color="#0b1530" toneMapped={false} />
        </mesh>
        {/* a little bar chart on screen */}
        {[0.25, 0.45, 0.35, 0.6, 0.5].map((h, i) => (
          <mesh key={i} position={[-0.36 + i * 0.18, 0.12 + h * 0.4, 0.023]}>
            <planeGeometry args={[0.1, h * 0.8]} />
            <meshBasicMaterial color={accent} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Dumbbell({ accent }: { accent: string }) {
  const plate = (x: number, r: number) => (
    <mesh position-x={x} rotation-z={Math.PI / 2}>
      <cylinderGeometry args={[r, r, 0.12, 40]} />
      <meshStandardMaterial color="#22262c" roughness={0.6} metalness={0.3} />
    </mesh>
  );
  return (
    <group>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.045, 0.045, 1.2, 16]} />
        <meshStandardMaterial color="#c9ced4" {...METAL} />
      </mesh>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.055, 0.055, 0.34, 16]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
      {plate(-0.4, 0.3)}
      {plate(0.4, 0.3)}
      {plate(-0.53, 0.23)}
      {plate(0.53, 0.23)}
    </group>
  );
}

/** Daily goal ring, nearly closed: "one more glass". */
export function GoalRing({ accent, pct }: { accent: string; pct: number }) {
  return (
    <group>
      <mesh>
        <torusGeometry args={[0.45, 0.05, 12, 64]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.25} />
      </mesh>
      <mesh rotation-z={Math.PI / 2}>
        <torusGeometry args={[0.45, 0.06, 12, 64, Math.PI * 2 * pct]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.12, 24, 16]} />
        <meshStandardMaterial color="#8fd8f0" roughness={0.1} metalness={0} />
      </mesh>
    </group>
  );
}
