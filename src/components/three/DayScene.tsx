"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useState, type RefObject } from "react";
import type * as THREE from "three";
import { Bottle } from "./Bottle";
import { Dumbbell, GoalRing, Laptop, Shadow, Stopwatch } from "./Props";
import { SceneCanvas } from "./SceneCanvas";
import { ease, smooth } from "./shared";
import { useColorway } from "@/lib/colorway";
import { DAY } from "@/lib/day";
import { pointer } from "@/lib/pointer";

const LAST = DAY.length - 1;
const FLOOR = -1.45;

/**
 * One bottle rides through the day. Between moments it flips end over end in a hop (a different move from the
 * hero's slide and the teardown), its lid screen switches to that moment, and each moment's prop swings in beside it.
 */
function Rig({ progress }: { progress: RefObject<number> }) {
  const cw = useColorway();
  const portrait = useThree((s) => s.size.width < s.size.height * 1.25);
  const halfW = useThree((s) => s.viewport.width / 2);
  const bottle = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const props = useRef<(THREE.Group | null)[]>([]);
  const st = useRef({ seg: 0, t: 0, shown: 0 });
  const [shown, setShown] = useState(0);

  const bx = portrait ? 0 : Math.min(1.3, halfW - 2.1);
  const by = portrait ? -1.05 : 0; // phones: below the copy, in front of the outlined clock
  const scale = portrait ? 0.55 : 1;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const s = st.current;
    s.t += dt;
    s.seg += (progress.current * LAST - s.seg) * ease(dt, 6);

    let flips = 0;
    let hop = 0;
    for (let k = 0; k < LAST; k++) {
      const f = smooth(k + 0.25, k + 0.75, s.seg);
      flips += f;
      hop += Math.sin(Math.PI * f);
    }
    const b = bottle.current!;
    b.position.set(bx, by + hop * 0.7 * scale, 0);
    b.rotation.set(flips * Math.PI * 2, s.t * 0.35 + pointer.x * 0.3, 0);
    b.scale.setScalar(scale);
    shadow.current!.position.set(bx, by + FLOOR * scale, 0); // at the bottle's foot, wherever the layout puts it
    shadow.current!.scale.setScalar(scale * (1 - hop * 0.45));

    const i = Math.round(s.seg);
    if (i !== s.shown) {
      s.shown = i;
      setShown(i); // swap the lid screen mid-flip
    }

    props.current.forEach((g, j) => {
      if (!g) return;
      const d = s.seg - j; // <0 not reached yet, >0 already passed
      const presence = Math.max(0, 1 - Math.abs(d) * 1.4);
      g.visible = presence > 0.01 && !portrait;
      g.position.set(bx + 1.6 - d * 3.2, -0.75 + Math.sin(s.t * 0.9 + j) * 0.08, -0.4);
      g.rotation.set(0.3, -0.6 + d * 1.6 + Math.sin(s.t * 0.5) * 0.15, d * 0.9); // swings in on an arc
      g.scale.setScalar(presence * 0.85);
    });
  });

  const propFor = (kind: (typeof DAY)[number]["prop"]) =>
    ({
      stopwatch: <Stopwatch accent={cw.accent} />,
      laptop: <Laptop accent={cw.accent} />,
      dumbbell: <Dumbbell accent={cw.accent} />,
      ring: <GoalRing accent={cw.accent} pct={DAY[LAST].screen.pct} />,
    })[kind];

  return (
    <>
      <group ref={bottle}>
        <Bottle color={cw.hex} accent={cw.accent} ink={cw.ink} screen={DAY[shown].screen} />
      </group>
      <Shadow ref={shadow} />
      {DAY.map((d, j) => (
        <group
          key={d.time}
          ref={(g) => {
            props.current[j] = g;
          }}
        >
          {propFor(d.prop)}
        </group>
      ))}
    </>
  );
}

export default function DayScene({ progress }: { progress: RefObject<number> }) {
  return (
    <SceneCanvas className="pointer-events-none absolute inset-0" camera={{ position: [0, 0.3, 8], fov: 30 }}>
      <Rig progress={progress} />
    </SceneCanvas>
  );
}
