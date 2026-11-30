"use client";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import type * as THREE from "three";
import { Bottle } from "./Bottle";
import { Shadow } from "./Props";
import { SceneCanvas } from "./SceneCanvas";
import { useColorway, type Colorway } from "@/lib/colorway";
import { pointer, prefersReducedMotion, setCursorLabel } from "@/lib/pointer";
import { formatPrice, getProduct } from "@/lib/products";

const FLOOR = -1.3;
const bottle = getProduct("sipiq")!;
const SIZES = bottle.sizes!.map((s, i) => ({
  ...s,
  price: formatPrice(bottle.price + s.extra),
  scale: [0.78, 0.9, 1][i],
  x: [-1.4, 0, 1.45][i],
}));

/** A size springs up out of the floor (staggered), idles with a slow spin, and hops when hovered. */
function SizeBottle({ size, i, cw, onSelect }: { size: (typeof SIZES)[number]; i: number; cw: Colorway; onSelect: () => void }) {
  const g = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const st = useRef({ t: 0, y: prefersReducedMotion() ? 0 : -5, v: 0, hover: false });
  const rest = FLOOR + 1.25 * size.scale; // bottle base sits on the floor

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const s = st.current;
    s.t += dt;
    if (s.t > i * 0.18) {
      s.v += (-s.y * 70 - s.v * 7) * dt; // springy pop-up from below the floor
      s.y += s.v * dt;
    }
    g.current!.position.set(size.x, rest + s.y, 0);
    g.current!.rotation.set(0, s.t * 0.3 * (i % 2 ? 1 : -1) + i * 0.8 + pointer.x * 0.25, s.hover ? Math.sin(s.t * 18) * 0.03 : 0);
    g.current!.scale.setScalar(size.scale);
    shadow.current!.scale.setScalar(size.scale * Math.max(0, 1 - Math.abs(s.y) * 0.5));
  });

  return (
    <>
      <group
        ref={g}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          st.current.hover = true;
          st.current.v += 2.5; // hop
          setCursorLabel(`${size.label}, ${size.price}`);
        }}
        onPointerOut={() => {
          st.current.hover = false;
          setCursorLabel(null);
        }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <Bottle color={cw.hex} accent={cw.accent} ink={cw.ink} screen={{ amount: size.label, tempC: 4, pct: 0.5 }} />
      </group>
      <Shadow ref={shadow} position={[size.x, FLOOR + 0.001, 0]} />
    </>
  );
}

function Trio({ cw, onSelect }: { cw: Colorway; onSelect: () => void }) {
  const g = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    g.current!.rotation.y = Math.sin(t.current * 0.35) * 0.18; // the trio sways together like a display turntable
  });
  return (
    <group ref={g}>
      {SIZES.map((s, i) => (
        <SizeBottle key={s.label} size={s} i={i} cw={cw} onSelect={onSelect} />
      ))}
    </group>
  );
}

export default function SizesScene() {
  const router = useRouter();
  const cw = useColorway();
  return (
    <SceneCanvas className="relative h-[420px] w-full" camera={{ position: [0, 0.5, 8], fov: 30 }}>
      <Trio cw={cw} onSelect={() => router.push(`/shop/${bottle.slug}`)} />
    </SceneCanvas>
  );
}
