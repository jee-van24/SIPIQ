"use client";
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { brand } from "@/lib/brand";
import { formatTemp, type TempUnit } from "@/lib/hydration";
import { Battery, LevelSensor, Pcb } from "./Internals";
import { Water } from "./Water";
import { PRINT_Y, ease, geo, highlight, partAmount, type Part } from "./shared";

export { explodeAmount } from "./shared";

/* ---------- touchscreen ---------- */

export type ScreenData = { amount: string; tempC: number; unit?: TempUnit; pct: number; off?: boolean };

// Lid screen: water in the bottle on the left, its temperature on the right, today's goal progress underneath.
function drawScreen(canvas: HTMLCanvasElement, s: ScreenData, accent: string) {
  const c = canvas.getContext("2d")!;
  const W = canvas.width;
  c.fillStyle = "#05080d";
  c.fillRect(0, 0, W, canvas.height);
  if (s.off) return; // asleep: a dark screen
  c.textBaseline = "alphabetic";
  c.font = "600 46px system-ui, sans-serif";

  c.fillStyle = "#ffffff";
  c.textAlign = "left";
  c.fillText(s.amount, 96, 70);

  const hot = s.tempC >= 40;
  c.fillStyle = hot ? "#ff9a6b" : "#8fe3f7";
  c.textAlign = "right";
  c.fillText(formatTemp(s.tempC, s.unit), W - 96, 70);
  // thermometer glyph before the temperature
  const tw = c.measureText(formatTemp(s.tempC, s.unit)).width;
  const gx = W - 96 - tw - 22;
  c.beginPath();
  c.roundRect(gx - 4, 30, 8, 30, 4);
  c.arc(gx, 64, 8, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = "#1f2937";
  c.fillRect(W / 2 - 1, 34, 2, 38);
  c.beginPath();
  c.roundRect(96, 96, W - 192, 12, 6);
  c.fill();
  c.fillStyle = s.pct >= 1 ? "#4ade80" : accent;
  c.beginPath();
  c.roundRect(96, 96, Math.max(12, (W - 192) * Math.min(1, s.pct)), 12, 6);
  c.fill();
}

/* ---------- logo print ---------- */

// Big vertical wordmark reading bottom-to-top, with the small brand line underneath. One texture per ink colour,
// cloned with UV offsets for the two halves. Redrawn once the brand fonts finish loading.
const printCache = new Map<string, Record<"full" | "a" | "b", THREE.CanvasTexture>>();

function drawPrint(canvas: HTMLCanvasElement, ink: string) {
  const c = canvas.getContext("2d")!;
  const { width: W, height: H } = canvas;
  c.clearRect(0, 0, W, H);
  c.fillStyle = ink;
  c.textAlign = "center";
  c.textBaseline = "middle";

  const display = `"Bricolage Grotesque", system-ui, sans-serif`;
  c.font = `800 100px ${display}`;
  const size = Math.min((H * 0.66 * 100) / c.measureText(brand.name).width, W * 0.78);
  c.save();
  c.translate(W / 2, H * 0.4);
  c.rotate(-Math.PI / 2);
  c.font = `800 ${size}px ${display}`;
  c.fillText(brand.name, 0, 0);
  c.restore();

  c.font = `500 ${W * 0.062}px "Instrument Sans", system-ui, sans-serif`;
  c.fillText(brand.bottleLine, W / 2, H * 0.85);
}

function printTextures(ink: string) {
  let set = printCache.get(ink);
  if (set) return set;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1240;
  drawPrint(canvas, ink);
  const full = new THREE.CanvasTexture(canvas);
  full.colorSpace = THREE.SRGBColorSpace;
  full.anisotropy = 8;
  const half = (offset: number) => {
    const t = full.clone();
    t.repeat.set(0.5, 1);
    t.offset.set(offset, 0);
    return t;
  };
  set = { full, b: half(0), a: half(0.5) };
  printCache.set(ink, set);
  const all = set;
  Promise.all([document.fonts.load(`800 100px "Bricolage Grotesque"`), document.fonts.load(`500 30px "Instrument Sans"`)])
    .then(() => {
      drawPrint(canvas, ink);
      Object.values(all).forEach((t) => (t.needsUpdate = true));
    })
    .catch(() => {}); // fallback font is fine
  return set;
}

function Print({ geometry, map, matRef }: { geometry: THREE.BufferGeometry; map: THREE.Texture; matRef: (m: THREE.MeshStandardMaterial | null) => void }) {
  return (
    <mesh geometry={geometry} position-y={PRINT_Y}>
      <meshStandardMaterial ref={matRef} map={map} transparent roughness={0.55} depthWrite={false} />
    </mesh>
  );
}

/* ---------- powder-coat grain ---------- */

// Fine speckle used as a bump + roughness map so the coating reads as a real sprayed finish, not flat CG plastic.
let grain: THREE.CanvasTexture | null = null;
function grainTexture() {
  if (grain) return grain;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d")!;
  const img = c.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 200 + Math.random() * 55;
    img.data.set([v, v, v, 255], i);
  }
  c.putImageData(img, 0, 0);
  grain = new THREE.CanvasTexture(canvas);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(10, 20);
  return grain;
}

/* ---------- lighting ---------- */

/** Image-based lighting + key, fill and a cool rim light so bottles separate from the dark page. Once per Canvas. */
export function Lights() {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return tex;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  return (
    <>
      <primitive object={env} attach="environment" />
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} />
      <directionalLight position={[0, 3, -6]} intensity={1.4} color="#bfe6ff" />
    </>
  );
}

/* ---------- bottle ---------- */

type Props = {
  color: string;
  accent?: string;
  ink?: string; // colour of the printed logo
  level?: number; // 0..1 water in bottle
  screen?: ScreenData;
  explode?: RefObject<number>; // teardown scroll progress
  lite?: boolean; // background bottles: outer parts only
  lidOnly?: boolean; // just the smart lid and its screen (the spare-lid product)
  capColor?: string; // lid colour (spare lids come in more than one)
  tintSpeed?: number; // how fast the body colour blends to a new colour (Infinity = instant)
  finish?: number; // 0 = powder coat, 1 = bare brushed steel (blends smoothly)
  glass?: boolean; // see-through shell showing the water and level sensor
} & ThreeElements["group"];

const STEEL = new THREE.Color("#c9ced4");

export function Bottle({
  color,
  accent = "#46c8e0",
  ink = "#0c2723",
  level = 0.7,
  screen,
  explode,
  lite,
  lidOnly,
  capColor = "#1b1e22",
  tintSpeed = 4,
  finish = 0,
  glass,
  ...group
}: Props) {
  const tint = useRef(new THREE.Color(color));
  const target = useMemo(() => new THREE.Color(color), [color]);
  const shellMats = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const printMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const fin = useRef(finish);
  const body = useRef(new THREE.Color());
  const linerMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const lid = useRef<THREE.Group>(null);
  const capMat = useRef<THREE.MeshStandardMaterial>(null);
  const screenMesh = useRef<THREE.Mesh>(null);
  const pcb = useRef<THREE.Group>(null);
  const battery = useRef<THREE.Group>(null);
  const seal = useRef<THREE.Mesh>(null);
  const sealMat = useRef<THREE.MeshStandardMaterial>(null);
  const shellA = useRef<THREE.Mesh>(null);
  const shellB = useRef<THREE.Mesh>(null);
  const innerMat = useRef<THREE.MeshStandardMaterial>(null);
  const base = useRef<THREE.Mesh>(null);
  const smoothed = useRef(0); // teardown progress, smoothed so wheel-scroll steps don't make parts jump

  const screenTex = useMemo(() => {
    if (lite) return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 144;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [lite]);

  useEffect(() => {
    if (!screenTex || !screen) return;
    drawScreen(screenTex.image as HTMLCanvasElement, screen, accent);
    screenTex.needsUpdate = true; // eslint-disable-line react-hooks/immutability -- three.js textures are updated in place
  }, [screenTex, screen?.amount, screen?.tempC, screen?.unit, screen?.pct, screen?.off, accent]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => screenTex?.dispose(), [screenTex]);

  useFrame((_, dt) => {
    tint.current.lerp(target, tintSpeed === Infinity ? 1 : ease(dt, tintSpeed));
    fin.current += (finish - fin.current) * ease(dt, 2.5);
    const f = fin.current;
    body.current.copy(tint.current).lerp(STEEL, f);
    shellMats.current.forEach((m) => {
      if (!m) return;
      m.color.copy(body.current);
      m.metalness = f;
      m.roughness = 0.68 - 0.43 * f;
      m.envMapIntensity = 0.6 + 0.85 * f;
      m.sheen = 0.35 * (1 - f);
    });
    printMats.current.forEach((m) => m && (m.opacity = (1 - f) * (glass ? 0.5 : 1)));

    if (!explode) return;
    const s = (smoothed.current += (explode.current - smoothed.current) * ease(dt, 7));
    const a = (k: Part) => partAmount(k, s);

    lid.current!.position.y = a("lid") * 1.6;
    lid.current!.rotation.y = -a("lid") * Math.PI * 2; // unscrews as it lifts
    screenMesh.current!.position.set(0, 1.17 + a("screen") * 1.2, a("screen") * 0.5);
    screenMesh.current!.rotation.x = -a("screen") * 0.3; // tips up toward the viewer
    pcb.current!.position.y = 1.03 + a("pcb") * 0.85;
    pcb.current!.rotation.set(a("pcb") * 0.9, a("pcb") * 0.5, 0); // flips to show the component side
    battery.current!.position.set(a("battery") * 0.62, 1.12 + a("battery") * 0.38, a("battery") * 0.15);
    battery.current!.rotation.z = -a("battery") * 0.5;
    seal.current!.position.y = 0.99 + a("seal") * 0.25;
    seal.current!.rotation.x = Math.PI / 2 + a("seal") * 0.35;
    shellA.current!.position.x = a("shell") * 0.8;
    shellA.current!.rotation.y = a("shell") * 0.35; // halves swing open like doors
    shellB.current!.position.x = -a("shell") * 0.8;
    shellB.current!.rotation.y = -a("shell") * 0.35;
    base.current!.position.y = -1.225 - a("base") * 0.45;

    capMat.current!.emissiveIntensity = highlight("lid", s) * 0.5;
    sealMat.current!.emissiveIntensity = highlight("seal", s) * 0.8;
    const walls = highlight("shell", s);
    innerMat.current!.emissiveIntensity = walls * 0.35;
    linerMats.current.forEach((m) => m && (m.emissiveIntensity = walls * 0.35));
  });

  const shellMat = (i: number) => (
    <meshPhysicalMaterial
      ref={(m) => {
        shellMats.current[i] = m;
      }}
      color={color}
      roughness={0.68}
      roughnessMap={grainTexture()}
      bumpMap={grainTexture()}
      bumpScale={0.6}
      envMapIntensity={0.6}
      clearcoat={0.08}
      clearcoatRoughness={0.6}
      sheen={0.35}
      sheenRoughness={0.7}
      sheenColor="#ffffff"
      side={THREE.DoubleSide}
      transparent={glass}
      opacity={glass ? 0.2 : 1}
      depthWrite={!glass}
    />
  );
  // Steel inside each shell half: what you see once the halves swing open (the outer wall of the vacuum flask).
  const liner = (i: number, geometry: THREE.BufferGeometry) =>
    explode && (
      <mesh geometry={geometry} scale={[0.985, 0.995, 0.985]}>
        <meshStandardMaterial
          ref={(m) => {
            linerMats.current[i] = m;
          }}
          color="#c9ced4"
          metalness={1}
          roughness={0.3}
          side={THREE.DoubleSide}
          emissive={accent}
          emissiveIntensity={0}
        />
      </mesh>
    );
  const print = printTextures(ink);
  const collar = (geometry: THREE.BufferGeometry) => (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#d6dade" metalness={1} roughness={0.26} side={THREE.DoubleSide} />
    </mesh>
  );

  return (
    <group {...group}>
      {lidOnly ? null : lite ? (
        <mesh geometry={geo.shellFull}>
          {shellMat(0)}
          <Print geometry={geo.printFull} map={print.full} matRef={(m) => (printMats.current[0] = m)} />
          {collar(geo.collarFull)}
        </mesh>
      ) : (
        <>
          <mesh ref={shellA} geometry={geo.shellA}>
            {shellMat(0)}
            <Print geometry={geo.printA} map={print.a} matRef={(m) => (printMats.current[0] = m)} />
            {liner(0, geo.shellA)}
            {collar(geo.collarA)}
          </mesh>
          <mesh ref={shellB} geometry={geo.shellB}>
            {shellMat(1)}
            <Print geometry={geo.printB} map={print.b} matRef={(m) => (printMats.current[1] = m)} />
            {liner(1, geo.shellB)}
            {collar(geo.collarB)}
          </mesh>
        </>
      )}

      <group ref={lid}>
        <mesh geometry={geo.cap} position-y={1.17}>
          <meshStandardMaterial ref={capMat} color={capColor} roughness={0.42} metalness={0.15} emissive={accent} emissiveIntensity={0} />
        </mesh>
        <mesh geometry={geo.grip} position-y={1.035}>
          <meshStandardMaterial color="#141619" roughness={0.6} metalness={0.2} />
        </mesh>
        {explode &&
          [0.975, 0.995, 1.015].map((y) => (
            <mesh key={y} geometry={geo.thread} position-y={y} rotation-x={Math.PI / 2}>
              <meshStandardMaterial color="#9aa3ad" metalness={1} roughness={0.3} />
            </mesh>
          ))}
      </group>

      {!lite && (
        <>
          <mesh ref={screenMesh} geometry={geo.screen} position-y={1.17}>
            <meshBasicMaterial map={screenTex} toneMapped={false} />
            <mesh geometry={geo.screenGlass}>
              <meshPhysicalMaterial color="#000000" roughness={0.04} metalness={0} transparent opacity={0.18} clearcoat={1} envMapIntensity={1.4} depthWrite={false} />
            </mesh>
          </mesh>
          {!lidOnly && (
            <mesh ref={base} geometry={geo.base} position-y={-1.225}>
              <meshStandardMaterial color="#1a1c1f" roughness={0.85} />
            </mesh>
          )}
        </>
      )}

      {explode && (
        <>
          <mesh geometry={geo.inner}>
            <meshStandardMaterial ref={innerMat} color="#c9ced4" metalness={1} roughness={0.22} side={THREE.DoubleSide} emissive={accent} emissiveIntensity={0} />
          </mesh>
          <group ref={pcb} position-y={1.03}>
            <Pcb accent={accent} progress={smoothed} />
          </group>
          <group ref={battery} position-y={1.12}>
            <Battery accent={accent} progress={smoothed} />
          </group>
          <mesh ref={seal} geometry={geo.seal} position-y={0.99} rotation-x={Math.PI / 2}>
            <meshStandardMaterial ref={sealMat} color="#2a2a2a" roughness={0.8} emissive={accent} emissiveIntensity={0} />
          </mesh>
        </>
      )}
      {(explode || glass) && (
        <>
          <LevelSensor accent={accent} level={level} progress={explode ? smoothed : undefined} />
          <Water level={level} />
        </>
      )}
    </group>
  );
}
