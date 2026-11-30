"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { WATER_BOTTOM, WATER_MAX, ease, highlight, sensorGlow } from "./shared";

const GOLD = { color: "#d6a84a", metalness: 1, roughness: 0.28 } as const;

/** Tracking chip board: MCU, support chips, gold edge pads, copper traces that pulse with data, and signal rings. */
export function Pcb({ accent, progress }: { accent: string; progress: RefObject<number> }) {
  const board = useRef<THREE.MeshStandardMaterial>(null);
  const traces = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const led = useRef<THREE.MeshBasicMaterial>(null);
  const t = useRef(0);

  useFrame((_, dt) => {
    t.current += dt;
    const hl = highlight("pcb", progress.current) + sensorGlow(progress.current) * 0.6;
    board.current!.emissiveIntensity = hl * 0.25;
    traces.current.forEach((m, i) => {
      if (m) m.emissiveIntensity = 0.15 + hl * 2.4 * Math.max(0, Math.sin(t.current * 7 - i * 0.8)); // pulse travels round the board
    });
    rings.current.forEach((r, i) => {
      if (!r) return;
      const ph = (t.current * 0.7 + i * 0.5) % 1;
      r.scale.setScalar(0.1 + ph * 0.45);
      (r.material as THREE.MeshBasicMaterial).opacity = hl * (1 - ph) * 0.9;
    });
    led.current!.color.set(accent).multiplyScalar(0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t.current * 5)));
  });

  const angles = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2 + 0.2);
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.32, 0.32, 0.035, 48]} />
        <meshStandardMaterial ref={board} color="#0d3a2e" roughness={0.55} emissive={accent} emissiveIntensity={0} />
      </mesh>
      <mesh position={[0.02, 0.032, 0.02]}>
        <boxGeometry args={[0.13, 0.03, 0.13]} />
        <meshStandardMaterial color="#111317" roughness={0.35} />
      </mesh>
      <mesh position={[-0.15, 0.028, -0.07]}>
        <boxGeometry args={[0.07, 0.022, 0.05]} />
        <meshStandardMaterial color="#16191e" roughness={0.4} />
      </mesh>
      <mesh position={[0.16, 0.028, -0.1]}>
        <boxGeometry args={[0.05, 0.022, 0.07]} />
        <meshStandardMaterial color="#16191e" roughness={0.4} />
      </mesh>
      {/* bluetooth antenna coil */}
      <mesh position={[-0.14, 0.024, 0.13]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.045, 0.006, 6, 24]} />
        <meshStandardMaterial color="#b87333" metalness={1} roughness={0.3} />
      </mesh>
      {Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * Math.PI * 2;
        return (
          <mesh key={`pad${i}`} position={[Math.cos(a) * 0.285, 0.02, Math.sin(a) * 0.285]} rotation-y={-a}>
            <boxGeometry args={[0.035, 0.006, 0.018]} />
            <meshStandardMaterial {...GOLD} />
          </mesh>
        );
      })}
      {angles.map((a, i) => (
        <mesh key={`tr${i}`} position={[Math.cos(a) * 0.165, 0.019, Math.sin(a) * 0.165]} rotation-y={-a}>
          <boxGeometry args={[0.14, 0.004, 0.008]} />
          <meshStandardMaterial
            ref={(m) => {
              traces.current[i] = m;
            }}
            color="#b87333"
            metalness={0.8}
            roughness={0.35}
            emissive={accent}
            emissiveIntensity={0.15}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.026, 0.24]}>
        <boxGeometry args={[0.035, 0.016, 0.035]} />
        <meshBasicMaterial ref={led} color={accent} toneMapped={false} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={`ring${i}`}
          ref={(r) => {
            rings.current[i] = r;
          }}
          position={[0.02, 0.05, 0.02]}
          rotation-x={-Math.PI / 2}
        >
          <ringGeometry args={[0.92, 1, 48]} />
          <meshBasicMaterial color={accent} transparent opacity={0} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/** Battery cell with label wrap, + terminal and a charge indicator that fills up while it is on show. */
export function Battery({ accent, progress }: { accent: string; progress?: RefObject<number> }) {
  const bars = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    const hl = progress ? highlight("battery", progress.current) : 1;
    const filled = Math.floor(((t.current * 0.9) % 1.25) * 4); // 0..4 bars, then a short pause
    bars.current.forEach((m, i) => m?.color.set(accent).multiplyScalar(i < filled ? 0.25 + hl * 0.75 : 0.12));
  });
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.11, 0.11, 0.26, 32]} />
        <meshStandardMaterial color="#aeb6c0" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.1135, 0.1135, 0.18, 32, 1, true]} />
        <meshStandardMaterial color="#1b2333" roughness={0.6} />
      </mesh>
      <mesh position-y={0.14}>
        <cylinderGeometry args={[0.035, 0.035, 0.02, 16]} />
        <meshStandardMaterial color="#c9ced4" metalness={1} roughness={0.2} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, -0.06 + i * 0.04, 0.115]}>
          <boxGeometry args={[0.06, 0.026, 0.004]} />
          <meshBasicMaterial
            ref={(m) => {
              bars.current[i] = m;
            }}
            color={accent}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

const PADS = 22;
const PAD_STEP = WATER_MAX / PADS;
const padMatrix = new THREE.Matrix4();
const padColor = new THREE.Color();
const dim = new THREE.Color("#16283c");

/**
 * Capacitive level sensor on the back of the inner wall: a flex strip of electrode pads.
 * Pads under the water light up; a scan pulse sweeps up to the waterline, like the chip polling each pad.
 * Lights up during its teardown stage.
 */
export function LevelSensor({ accent, level, progress }: { accent: string; level: number; progress?: RefObject<number> }) {
  const pads = useRef<THREE.InstancedMesh>(null);
  const sim = useRef({ t: 0, level });
  const accentColor = useRef(new THREE.Color(accent));

  useEffect(() => {
    for (let i = 0; i < PADS; i++) {
      padMatrix.makeTranslation(0, WATER_BOTTOM + PAD_STEP * (i + 0.5), 0);
      pads.current!.setMatrixAt(i, padMatrix);
    }
    pads.current!.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, dt) => {
    const st = sim.current;
    st.t += dt;
    st.level += (level - st.level) * ease(dt, 3);
    accentColor.current.set(accent);
    const act = progress ? 0.15 + sensorGlow(progress.current) * 1.1 : 0.9; // always live outside the teardown
    const surface = st.level * PADS; // pads below this index are submerged
    const scan = ((st.t * 0.55) % 1) * Math.max(surface, 1);
    for (let i = 0; i < PADS; i++) {
      const wet = i + 0.5 < surface;
      const near = Math.max(0, 1 - Math.abs(i - scan) / 1.5);
      if (wet) padColor.copy(accentColor.current).multiplyScalar(0.25 + act * (0.55 + near * 0.9));
      else padColor.copy(dim).lerp(accentColor.current, near * act * 0.3);
      pads.current!.setColorAt(i, padColor);
    }
    pads.current!.instanceColor!.needsUpdate = true;
  });

  return (
    <group position-z={-0.408}>
      {/* flex circuit backing + ribbon up to the lid */}
      <mesh position-y={WATER_BOTTOM + WATER_MAX / 2}>
        <boxGeometry args={[0.08, WATER_MAX + 0.04, 0.006]} />
        <meshStandardMaterial color="#c58a2a" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position-y={(WATER_BOTTOM + WATER_MAX + 1.0) / 2}>
        <boxGeometry args={[0.035, 1.0 - (WATER_BOTTOM + WATER_MAX), 0.004]} />
        <meshStandardMaterial color="#c58a2a" roughness={0.5} metalness={0.2} />
      </mesh>
      <instancedMesh ref={pads} args={[undefined, undefined, PADS]} position-z={0.005}>
        <boxGeometry args={[0.058, PAD_STEP - 0.014, 0.006]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
