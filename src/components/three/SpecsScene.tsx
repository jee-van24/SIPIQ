"use client";
import { useFrame } from "@react-three/fiber";
import { memo, useRef } from "react";
import type * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import { BatteryModel, CapacityModel, DisplayModel, InsulationModel, LiveContext, MaterialModel, SensorModel, SplashModel } from "./SpecModels";
import { ease } from "./shared";
import { useColorway, type Colorway } from "@/lib/colorway";
import { pointer } from "@/lib/pointer";
import { SPECS, type SpecControls, type SpecId } from "@/lib/specs";

// memo: switching specs only re-renders the two models whose "active" flag changed, not all seven. Each model with
// controls gets only its own slice of them, so using one spec's controls doesn't re-render the others.
type AnyModel = React.ComponentType<{ active: boolean; cw: Colorway; ctl?: SpecControls[keyof SpecControls] }>;
const MODELS = {
  capacity: memo(CapacityModel),
  insulation: memo(InsulationModel),
  material: memo(MaterialModel),
  sensor: memo(SensorModel),
  display: memo(DisplayModel),
  battery: memo(BatteryModel),
  water: memo(SplashModel),
} as unknown as Record<SpecId, AnyModel>;
const WARMUP_FRAMES = 3;

/**
 * Hands over between specs: the old model sinks and turns away while the next rises into place.
 * For the first few frames every slot is drawn at near-zero scale, so all shaders and textures are ready on the GPU
 * before any of them is first needed (otherwise the first switch to each spec hitches while it compiles).
 */
function Slot({ active, children }: { active: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const p = useRef(0);
  const live = useRef(false);
  const frames = useRef(0);
  useFrame((_, dt) => {
    p.current += ((active ? 1 : 0) - p.current) * ease(dt, 5);
    const v = p.current;
    const shown = v > 0.01;
    const warming = frames.current++ < WARMUP_FRAMES;
    live.current = shown;
    g.current!.visible = shown || warming;
    g.current!.scale.setScalar(shown ? 0.7 + 0.3 * v : 0.0001);
    g.current!.position.set(pointer.x * 0.08, (1 - v) * -1.4, 0);
    g.current!.rotation.y = (1 - v) * -0.9;
  });
  return (
    <LiveContext value={live}>
      <group ref={g}>{children}</group>
    </LiveContext>
  );
}

export default function SpecsScene({ active, ctl }: { active: number; ctl: SpecControls }) {
  const cw = useColorway();
  return (
    <SceneCanvas camera={{ position: [0, 0.2, 8.2], fov: 30 }}>
      {SPECS.map((s, i) => {
        const Model = MODELS[s.id];
        return (
          <Slot key={s.id} active={i === active}>
            <Model active={i === active} cw={cw} ctl={ctl[s.id as keyof SpecControls]} />
          </Slot>
        );
      })}
    </SceneCanvas>
  );
}
