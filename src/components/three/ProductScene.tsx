"use client";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Bottle } from "./Bottle";
import { Shadow } from "./Props";
import { SceneCanvas } from "./SceneCanvas";
import { SHELL, ease } from "./shared";
import { colorways } from "@/lib/colorways";
import { prefersReducedMotion, setCursor } from "@/lib/pointer";

export type ProductModel = "bottle" | "lid" | "sleeve" | "cable";
type Props = { model: ProductModel; color: { name: string; hex: string }; size?: string };

const SIZE_SCALE: Record<string, number> = { "500 ml": 0.86, "750 ml": 0.94, "1 L": 1 };

/**
 * Drag sideways to spin (with momentum, like the hero bottle), drag up or down to roll it over; it springs back
 * upright when let go and idles with a slow turn.
 */
function Spinner({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const s = useRef({ yaw: 0.5, vel: 0, roll: 0, rollVel: 0, drag: false, x: 0, y: 0 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const st = s.current;
      if (!st.drag) return;
      st.vel = (e.clientX - st.x) * 0.012;
      st.yaw += st.vel;
      st.roll = THREE.MathUtils.clamp(st.roll + (e.clientY - st.y) * 0.01, -1.2, 1.2);
      st.x = e.clientX;
      st.y = e.clientY;
    };
    const up = () => {
      if (!s.current.drag) return;
      s.current.drag = false;
      setCursor(null);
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
    const st = s.current;
    if (!st.drag) {
      st.yaw += st.vel + (prefersReducedMotion() ? 0 : dt * 0.35);
      st.vel *= 0.94;
      st.rollVel += (-st.roll * 40 - st.rollVel * 6) * dt; // springs back upright with a little wobble
      st.roll += st.rollVel * dt;
    }
    g.current!.rotation.set(st.roll, st.yaw, 0);
  });

  return (
    <group
      ref={g}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        Object.assign(s.current, { drag: true, x: e.clientX, y: e.clientY, rollVel: 0 });
        setCursor("grab");
      }}
      onPointerOver={() => setCursor("grab")}
      onPointerOut={() => !s.current.drag && setCursor(null)}
    >
      {children}
    </group>
  );
}

/* ---------- accessories ---------- */

// Silicone sleeve: hugs the lower body of the bottle, closed at the base, with a soft lip on top.
const sleeveGeo = new THREE.LatheGeometry(
  [...SHELL.filter((p) => p.y < -0.25).map((p) => new THREE.Vector2(p.x * 1.035, p.y - 0.006)), new THREE.Vector2(0.505, -0.2), new THREE.Vector2(0.49, -0.18)],
  96,
);

function Sleeve({ hex }: { hex: string }) {
  return (
    <group position-y={0.05}>
      <Bottle lite color="#c9ced4" finish={1} tintSpeed={Infinity} />
      <mesh geometry={sleeveGeo}>
        <meshPhysicalMaterial color={hex} roughness={0.85} sheen={0.6} sheenRoughness={0.6} sheenColor="#ffffff" />
      </mesh>
    </group>
  );
}

// Magnetic charging cable: the snap-on puck, a loose coil of cable, and the USB-C plug.
const coil = new THREE.CatmullRomCurve3(
  [
    [0, 0.72, 0],
    [0.15, 0.35, 0.2],
    [0.55, 0.1, 0.25],
    [0.6, -0.35, -0.1],
    [0.1, -0.55, -0.35],
    [-0.45, -0.35, -0.15],
    [-0.5, 0.05, 0.25],
    [-0.15, 0.2, 0.35],
    [0.25, -0.15, 0.35],
    [0.2, -0.75, 0.1],
    [0, -0.95, 0],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
);
const cableGeo = new THREE.TubeGeometry(coil, 200, 0.035, 12, false);

function Cable({ hex, accent }: { hex: string; accent: string }) {
  return (
    <group scale={1.15}>
      <group position-y={0.82}>
        <mesh>
          <cylinderGeometry args={[0.3, 0.3, 0.12, 48]} />
          <meshStandardMaterial color="#1d2126" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position-y={0.061} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.17, 0.2, 48]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>
      </group>
      <mesh geometry={cableGeo}>
        <meshStandardMaterial color={hex} roughness={0.55} />
      </mesh>
      <group position-y={-1.13}>
        <mesh>
          <boxGeometry args={[0.2, 0.36, 0.11]} />
          <meshStandardMaterial color={hex} roughness={0.5} />
        </mesh>
        <mesh position-y={-0.24}>
          <boxGeometry args={[0.13, 0.14, 0.045]} />
          <meshStandardMaterial color="#c9ced4" metalness={1} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- scene ---------- */

function Model({ model, color, size }: Props) {
  const cw = colorways.find((c) => c.id === color.name.toLowerCase());
  const accent = cw?.accent ?? "#46c8e0";
  const g = useRef<THREE.Group>(null);
  const scale = model === "bottle" ? (SIZE_SCALE[size ?? ""] ?? 0.94) : 1;
  useFrame((_, dt) => {
    const s = g.current!.scale.x + (scale - g.current!.scale.x) * ease(dt, 8); // eases when the size changes
    g.current!.scale.setScalar(s);
  });

  return (
    <group ref={g} scale={scale}>
      {model === "bottle" && <Bottle color={color.hex} accent={accent} ink={cw?.ink} screen={{ amount: size ?? "750 ml", tempC: 6, pct: 0.6 }} />}
      {model === "lid" && (
        <group position-y={-1.17 * 2.4} scale={2.4}>
          <Bottle lidOnly capColor={color.hex} color={color.hex} accent={accent} screen={{ amount: "620 ml", tempC: 6, pct: 0.6 }} />
        </group>
      )}
      {model === "sleeve" && <Sleeve hex={color.hex} />}
      {model === "cable" && <Cable hex={color.hex} accent={accent} />}
    </group>
  );
}

export default function ProductScene(props: Props) {
  return (
    <SceneCanvas camera={{ position: [0, 0.2, 7.4], fov: 30 }}>
      <Spinner>
        <Model {...props} />
      </Spinner>
      <Shadow position-y={-1.45} scale={0.9} />
    </SceneCanvas>
  );
}
