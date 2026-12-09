import * as THREE from "three";

// Bottle is ~2.6 units tall, centred near y=0. Outer profile is revolved (lathe) around the y axis.
const V = (x: number, y: number) => new THREE.Vector2(x, y);
const arc = (cx: number, cy: number, r: number, from: number, to: number, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return V(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  });
const curve = (...p: [number, number][]) => new THREE.CubicBezierCurve(...(p.map(([x, y]) => V(x, y)) as [THREE.Vector2, THREE.Vector2, THREE.Vector2, THREE.Vector2])).getPoints(24);
// Filleted base, straight wall, then a soft S-curve shoulder into the neck (enough points that the silhouette never looks faceted).
export const SHELL = [
  V(0, -1.2),
  ...arc(0.4, -1.1, 0.1, -Math.PI / 2, 0),
  ...curve([0.5, 0.62], [0.5, 0.86], [0.36, 0.84], [0.36, 0.97]).slice(0, -1),
  V(0.36, 1.0),
];
export const INNER = SHELL.map((p) => V(p.x * 0.9, p.y * 0.97));
export const WATER_BOTTOM = -1.14;
export const WATER_MAX = 1.72;
export const WATER_R = 0.43;
export const PRINT_ARC = 0.75; // half-width of the logo print, radians either side of the front
export const PRINT_H = 1.7;
export const PRINT_Y = -0.2;

const COLLAR = [V(0.366, 0.955), V(0.372, 0.965), ...arc(0.356, 1.0, 0.016, 0, Math.PI, 8), V(0.336, 0.985), V(0.326, 0.97)];

/** Cylinder whose surface carries `ribs` rounded vertical ridges, like a knurled grip. */
function ribbed(r: number, h: number, ribs: number) {
  const g = new THREE.CylinderGeometry(r, r, h, ribs * 4, 1, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const a = Math.atan2(z, x);
    const k = (r + 0.004 * Math.abs(Math.cos((a * ribs) / 2))) / Math.hypot(x, z);
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  g.computeVertexNormals();
  return g;
}

// Geometry shared by every bottle instance on the page.
export const geo = {
  shellFull: new THREE.LatheGeometry(SHELL, 128),
  // Halves overlap by a hair so no crack shows down the front seam when assembled.
  shellA: new THREE.LatheGeometry(SHELL, 64, -0.004, Math.PI + 0.008), // +x half
  shellB: new THREE.LatheGeometry(SHELL, 64, Math.PI - 0.004, Math.PI + 0.008), // -x half
  // Bare steel lip where the powder coat stops: rolls over the mouth and down into the inner wall.
  collarFull: new THREE.LatheGeometry(COLLAR, 96),
  collarA: new THREE.LatheGeometry(COLLAR, 48, -0.004, Math.PI + 0.008),
  collarB: new THREE.LatheGeometry(COLLAR, 48, Math.PI - 0.004, Math.PI + 0.008),
  inner: new THREE.LatheGeometry(INNER, 96, Math.PI / 4, Math.PI * 1.5), // cutaway facing the camera
  shellCut: new THREE.LatheGeometry(SHELL, 96, Math.PI / 4, Math.PI * 1.5), // outer wall with the same cutaway
  gap: new THREE.LatheGeometry(SHELL.map((p) => new THREE.Vector2(p.x * 0.95, p.y * 0.985)), 96, Math.PI / 4, Math.PI * 1.5), // the vacuum between walls
  // Lid: soft-radiused top edge and a shallow dished top, centred on its own origin (spans ±0.17).
  cap: new THREE.LatheGeometry([V(0, -0.17), V(0.375, -0.17), V(0.38, -0.16), ...arc(0.33, 0.1, 0.05, 0, Math.PI / 2, 8), V(0.2, 0.15), V(0, 0.145)], 96),
  grip: ribbed(0.385, 0.07, 96), // knurled band below the screen (spans y 1.0–1.07 on the lid)
  thread: new THREE.TorusGeometry(0.335, 0.009, 6, 48),
  screen: new THREE.CylinderGeometry(0.386, 0.386, 0.2, 48, 1, true, -0.9, 1.8),
  screenGlass: new THREE.CylinderGeometry(0.389, 0.389, 0.2, 48, 1, true, -0.94, 1.88), // cover glass, catches reflections
  seal: new THREE.TorusGeometry(0.34, 0.025, 12, 48),
  // Rubber foot tucked under the flat bottom. Its top stays clear of the shell's curved edge: surfaces that nearly touch flicker.
  base: new THREE.LatheGeometry([V(0, -0.025), ...arc(0.36, -0.005, 0.02, -Math.PI / 2, 0, 6), V(0.38, 0.015), V(0, 0.015)], 96),
  printFull: new THREE.CylinderGeometry(0.503, 0.503, PRINT_H, 32, 1, true, -PRINT_ARC, PRINT_ARC * 2),
  printB: new THREE.CylinderGeometry(0.503, 0.503, PRINT_H, 16, 1, true, -PRINT_ARC, PRINT_ARC), // -x side
  printA: new THREE.CylinderGeometry(0.503, 0.503, PRINT_H, 16, 1, true, 0, PRINT_ARC), // +x side
};

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent smoothing factor. */
export const ease = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);
// Slight overshoot so parts "pop" out and settle instead of sliding linearly.
const backOut = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

// Teardown timeline: scroll progress s (0..1) → how far each part has moved out. Everything returns home from s=0.78 and is whole by 0.9.
export const WINDOWS = {
  lid: [0.08, 0.18],
  screen: [0.16, 0.28],
  pcb: [0.26, 0.36],
  seal: [0.3, 0.42],
  battery: [0.34, 0.46],
  shell: [0.46, 0.58],
  base: [0.5, 0.6],
} as const;
export type Part = keyof typeof WINDOWS;
const back = (s: number) => 1 - smooth(0.78, 0.9, s);
export const partAmount = (part: Part, s: number) => {
  const [a, b] = WINDOWS[part];
  return backOut(clamp01((s - a) / (b - a))) * back(s);
};
/** 0..1 glow while a part is the one being explained, fading once the next part starts moving. */
export const highlight = (part: Part, s: number) => {
  const [a, b] = WINDOWS[part];
  return smooth(a, b, s) * (1 - smooth(b + 0.05, b + 0.12, s));
};
export const explodeAmount = (s: number) => smooth(0.08, 0.5, s) * back(s);
export const sensorGlow = (s: number) => smooth(0.6, 0.68, s) * (1 - smooth(0.78, 0.85, s));
