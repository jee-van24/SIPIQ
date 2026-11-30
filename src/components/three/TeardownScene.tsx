"use client";
import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import type * as THREE from "three";
import { Bottle, explodeAmount } from "./Bottle";
import { SceneCanvas } from "./SceneCanvas";
import { useColorway } from "@/lib/colorway";
import { pointer } from "@/lib/pointer";

/** Pulls the camera back while the bottle comes apart, and keeps the cutaway facing the viewer. */
function Rig({ progress, children }: { progress: RefObject<number>; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ camera }, dt) => {
    const a = explodeAmount(progress.current);
    const k = 1 - Math.exp(-dt * 6);
    camera.position.z += (6.6 + a * 4.2 - camera.position.z) * k;
    camera.position.y += (0.2 + a * 0.9 - camera.position.y) * k;
    camera.lookAt(0, 0.1 + a * 0.75, 0);
    const r = g.current!.rotation;
    r.y += (-0.3 + pointer.x * 0.25 - r.y) * k;
    r.x += (0.1 - pointer.y * 0.08 - r.x) * k;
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
