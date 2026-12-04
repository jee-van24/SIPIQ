"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Bottle } from "./Bottle";
import { Shadow } from "./Props";
import { SceneCanvas } from "./SceneCanvas";
import { ease } from "./shared";
import { useColorway } from "@/lib/colorway";
import { pointer } from "@/lib/pointer";
import { drinkTemp, SPECS, type SpecControls, type SpecId } from "@/lib/specs";

/*
 * One big bottle tells every spec. Each spec is a pose: how far the bottle is taken apart (the teardown timeline,
 * 0 = whole), how close the camera is and where it looks. Moving between poses runs the teardown forwards or
 * backwards, so the bottle opens up for the sensor and battery and puts itself back together for the outro.
 */
type Pose = { s: number; zoom: number; x: number; y: number; turn: number };
const POSES: Record<SpecId | "outro", Pose> = {
  capacity: { s: 0, zoom: 0.72, x: 0, y: 0.1, turn: -0.35 },
  insulation: { s: 0, zoom: 0.95, x: 0, y: 0, turn: -0.35 },
  material: { s: 0, zoom: 1, x: 0, y: 0, turn: -0.35 },
  display: { s: 0, zoom: 2.6, x: 0, y: -2.57, turn: 0 }, // pushes in on the lid screen
  water: { s: 0, zoom: 0.92, x: 0, y: 0.1, turn: -0.35 },
  sensor: { s: 0.72, zoom: 1.45, x: 0, y: -0.1, turn: 0 }, // shells open, the sensor strip glows
  battery: { s: 0.44, zoom: 1.5, x: -0.35, y: -2.5, turn: -0.2 }, // the lid comes apart, the battery lifts out
  outro: { s: 0, zoom: 1, x: 0, y: 0, turn: -0.35 },
};
const FLOOR = -1.35;

/* Heat for insulation: outside heat drifts in and bounces off the outer wall; a hot drink's heat is turned back. */
const HEAT = 36;
type Heat = { a: number; y: number; r: number; v: number; out: boolean };
const WALL = 0.56;
const INSIDE = 0.42;
const fresh = (p: Partial<Heat>, hot: boolean): Heat =>
  Object.assign(p, {
    a: Math.random() * Math.PI * 2,
    y: hot ? -1 + Math.random() * 0.95 : -1 + Math.random() * 1.8,
    r: hot ? Math.random() * 0.3 : 1 + Math.random() * 1.6,
    v: 0.6 + Math.random() * 0.6,
    out: hot,
  }) as Heat;
function stepHeat(
  ps: Heat[],
  dt: number,
  hot: boolean,
  size: number,
  mesh: THREE.InstancedMesh,
) {
  if (!ps.length) for (let i = 0; i < HEAT; i++) ps.push(fresh({}, hot));
  ps.forEach((p, i) => {
    p.r += (p.out ? p.v : -p.v) * dt;
    if (hot) {
      if (p.out && p.r > INSIDE) p.out = false;
      if (!p.out && p.r < 0.02) p.out = true;
    } else {
      if (!p.out && p.r < WALL) p.out = true;
      if ((p.out && p.r > 2.6) || p.r < 0.02) fresh(p, hot);
    }
    const fade = p.r > 1.6 ? Math.max(0, 1 - (p.r - 1.6) / 0.8) : 1;
    m4.compose(
      v3.set(Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r),
      q0,
      s3.setScalar(0.032 * fade * size + 1e-4),
    );
    mesh.setMatrixAt(i, m4);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

/* Rain for water resistance: drops fall on the bottle and splash off the lid, shoulders and floor. */
const DROPS = 70;
type Drop = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  splash: number;
};
const surfaceAt = (r: number) => (r < 0.38 ? 1.36 : r < 0.5 ? 0.9 : FLOOR);
const respawn = (d: Partial<Drop>, high: boolean): Drop => {
  const r = Math.sqrt(Math.random()) * 0.95;
  const a = Math.random() * Math.PI * 2;
  return Object.assign(d, {
    x: Math.cos(a) * r,
    z: Math.sin(a) * r,
    y: 2.4 + Math.random() * (high ? 3 : 1),
    vx: 0,
    vy: -4 - Math.random() * 2,
    vz: 0,
    splash: 0,
  }) as Drop;
};
function stepRain(
  ds: Drop[],
  dt: number,
  size: number,
  mesh: THREE.InstancedMesh,
) {
  if (!ds.length) for (let i = 0; i < DROPS; i++) ds.push(respawn({}, true));
  ds.forEach((d, i) => {
    d.vy -= 9 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.z += d.vz * dt;
    const r = Math.hypot(d.x, d.z);
    if (!d.splash && d.y < surfaceAt(r)) {
      const a = Math.atan2(d.z, d.x) + (Math.random() - 0.5);
      Object.assign(d, {
        y: surfaceAt(r),
        vy: 1 + Math.random() * 1.4,
        vx: Math.cos(a) * (0.5 + Math.random()),
        vz: Math.sin(a) * (0.5 + Math.random()),
        splash: 0.001,
      });
    }
    if (d.splash) d.splash += dt;
    if (d.splash > 0.45 || d.y < FLOOR - 0.2) respawn(d, false);
    const fade = d.splash ? 1 - d.splash / 0.45 : 1;
    m4.compose(
      v3.set(d.x, d.y, d.z),
      q0,
      d.splash
        ? s3.setScalar(0.022 * fade * size + 1e-4)
        : s3.set(0.016 * size + 1e-4, 0.055 * size + 1e-4, 0.016 * size + 1e-4),
    );
    mesh.setMatrixAt(i, m4);
  });
  mesh.instanceMatrix.needsUpdate = true;
}
const m4 = new THREE.Matrix4();
const q0 = new THREE.Quaternion();
const v3 = new THREE.Vector3();
const s3 = new THREE.Vector3();

/** Steps through a list of values on a timer while `on` (demo loops for the lid screen and water level). */
function useTicker<T>(on: boolean, values: readonly T[], ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setI((n) => (n + 1) % values.length), ms);
    return () => clearInterval(id);
  }, [on, values.length, ms]);
  return values[i];
}
const FINISHES = [0, 1, 1, 0] as const;
const LEVELS = [0.92, 0.78, 0.64, 0.5, 0.36, 0.92] as const;
const STEPS = [0, 1, 2, 3, 4, 5] as const;
const PCTS = [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1, 1, 1] as const;
const DRUNK_L = 1.2;
const SIZES = [
  { label: "500 ml", k: 0.6 / 0.7, x: -1.3 },
  { label: "1 L", k: 0.8 / 0.7, x: 1.35 },
];

type SceneProps = { active: number; ctl: SpecControls };

export default function SpecsScene(props: SceneProps) {
  return (
    <SceneCanvas camera={{ position: [0, 0.2, 8.2], fov: 30 }}>
      <OneBottle {...props} />
    </SceneCanvas>
  );
}

function OneBottle({ active, ctl }: SceneProps) {
  const cw = useColorway();
  const id: SpecId | "outro" = SPECS[active]?.id ?? "outro";
  const rig = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const siblings = useRef<(THREE.Group | null)[]>([]);
  const heat = useRef<THREE.InstancedMesh>(null);
  const rain = useRef<THREE.InstancedMesh>(null);
  const explode = useRef(0);
  const st = useRef({
    t: 0,
    zoom: 1,
    x: 0,
    y: 0,
    turn: -0.35,
    cap: 0,
    ins: 0,
    wet: 0,
    walk: 0,
    frames: 0,
  });
  const heatParts = useRef<Heat[]>([]);
  const drops = useRef<Drop[]>([]);
  const hot = ctl.insulation.mode === "hot";

  useEffect(() => {
    heatParts.current = []; // heat changes direction: start the particles over
  }, [hot]);
  useEffect(() => {
    if (ctl.sensor.walk) st.current.walk = 2;
  }, [ctl.sensor.walk]);

  // Demo loops run only while their spec is on screen and the visitor hasn't taken over the controls.
  const finishLoop = useTicker(
    id === "material" && ctl.material.finish === null,
    FINISHES,
    1400,
  );
  const step = useTicker(
    id === "sensor" && ctl.sensor.ml === null,
    STEPS,
    1300,
  );
  const pctLoop = useTicker(id === "display" && !ctl.display, PCTS, 450);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const s = st.current;
    const p = POSES[id];
    s.t += dt;
    // Taking apart and putting back together runs a little slower than the camera, so each part's move is visible.
    explode.current += (p.s - explode.current) * ease(dt, 2.2);
    const k = ease(dt, 3);
    s.zoom += (p.zoom - s.zoom) * k;
    s.x += (p.x - s.x) * k;
    s.y += (p.y - s.y) * k;
    s.turn += (p.turn - s.turn) * k;
    s.cap += ((id === "capacity" ? 1 : 0) - s.cap) * ease(dt, 3.5);
    s.ins += ((id === "insulation" ? 1 : 0) - s.ins) * ease(dt, 4);
    s.wet += ((id === "water" ? 1 : 0) - s.wet) * ease(dt, 4);
    s.walk = Math.max(0, s.walk - dt);
    const j = Math.min(1, s.walk) * 0.22; // the sensor's "bumpy walk"

    rig.current!.scale.setScalar(s.zoom);
    rig.current!.position.set(s.x * s.zoom + pointer.x * 0.08, s.y, 0);
    spin.current!.rotation.set(
      0.05 + Math.sin(s.t * 11) * j - pointer.y * 0.06,
      s.turn + Math.sin(s.t * 0.4) * 0.18 + pointer.x * 0.25,
      Math.sin(s.t * 7.3) * j,
    );
    spin.current!.position.y = Math.abs(Math.sin(s.t * 11)) * j * 0.5;

    // The other two sizes slide out from behind the bottle, standing on the same floor.
    const warm = s.frames++ < 3; // draw everything once up front so nothing stalls compiling on first use
    SIZES.forEach((c, i) => {
      const g = siblings.current[i]!;
      const sc = c.k * (0.25 + 0.75 * s.cap);
      g.visible = s.cap > 0.01 || warm;
      g.scale.setScalar(sc);
      g.position.set(c.x * s.cap, -1.25 + 1.25 * sc, -0.6 * (1 - s.cap));
      g.rotation.y = 0.4 + s.t * 0.15 * (i ? -1 : 1);
    });
    heat.current!.visible = s.ins > 0.01 || warm;
    if (heat.current!.visible)
      stepHeat(heatParts.current, dt, hot, s.ins, heat.current!);
    rain.current!.visible = s.wet > 0.01 || warm;
    if (rain.current!.visible)
      stepRain(drops.current, dt, s.wet, rain.current!);
  });

  const temp = drinkTemp(ctl.insulation.mode, "sipiq", ctl.insulation.hours);
  const level =
    id === "sensor"
      ? ctl.sensor.ml === null
        ? LEVELS[step]
        : ctl.sensor.ml / 750
      : 0.7;
  const screen =
    id === "capacity"
      ? { amount: "750 ml", tempC: 4, pct: 0.5 }
      : id === "insulation"
        ? { amount: `${Math.round(temp)}°C`, tempC: temp, pct: 0.6 }
        : id === "material"
          ? { amount: "18/8", tempC: 4, pct: 1 }
          : id === "display"
            ? ctl.display
              ? {
                  amount: `${ctl.display.goal.toFixed(2)} L`,
                  tempC: 6,
                  pct: DRUNK_L / ctl.display.goal,
                  off: !ctl.display.awake,
                }
              : {
                  amount: `${Math.round(750 - pctLoop * 520)} ml`,
                  tempC: 6,
                  pct: pctLoop,
                }
            : id === "water"
              ? { amount: "IPX6", tempC: 4, pct: 1 }
              : id === "sensor"
                ? {
                    amount: `${Math.round(level * 750)} ml`,
                    tempC: 4,
                    pct:
                      ctl.sensor.ml === null
                        ? 0.3 + Math.min(step, 4) * 0.12
                        : ctl.sensor.pct,
                  }
                : id === "battery"
                  ? { amount: "14 days", tempC: 4, pct: 1 }
                  : { amount: "520 ml", tempC: 6, pct: 0.72 };

  return (
    <group ref={rig}>
      <group ref={spin}>
        <Bottle
          color={cw.hex}
          accent={cw.accent}
          ink={cw.ink}
          explode={explode}
          level={level}
          finish={id === "material" ? (ctl.material.finish ?? finishLoop) : 0}
          screen={screen}
        />
        <instancedMesh ref={heat} args={[undefined, undefined, HEAT]} frustumCulled={false}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color="#ff8a5c" toneMapped={false} />
        </instancedMesh>
      </group>
      {SIZES.map((c, i) => (
        <group
          key={c.label}
          ref={(g) => {
            siblings.current[i] = g;
          }}
        >
          <Bottle
            color={cw.hex}
            accent={cw.accent}
            ink={cw.ink}
            screen={{ amount: c.label, tempC: 4, pct: 0.5 }}
          />
        </group>
      ))}
      <instancedMesh ref={rain} args={[undefined, undefined, DROPS]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhysicalMaterial
          color="#a8e4f7"
          transparent
          opacity={0.75}
          roughness={0}
          clearcoat={1}
          envMapIntensity={2}
        />
      </instancedMesh>
      <Shadow position-y={FLOOR + 0.12} />
    </group>
  );
}
