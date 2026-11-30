import * as THREE from "three";

// Bottle is ~2.6 units tall, centred near y=0. Outer profile is revolved (lathe) around the y axis.
const V = (x: number, y: number) => new THREE.Vector2(x, y);
export const SHELL = [V(0, -1.2), V(0.4, -1.2), V(0.47, -1.17), V(0.5, -1.1), V(0.5, 0.68), V(0.48, 0.8), V(0.42, 0.9), V(0.36, 0.96), V(0.36, 1.0)];
export const INNER = SHELL.map((p) => V(p.x * 0.9, p.y * 0.97));
export const WATER_BOTTOM = -1.14;
export const WATER_MAX = 1.72;
export const WATER_R = 0.43;
export const PRINT_ARC = 0.75; // half-width of the logo print, radians either side of the front
export const PRINT_H = 1.7;
export const PRINT_Y = -0.2;

// Geometry shared by every bottle instance on the page.
export const geo = {
  shellFull: new THREE.LatheGeometry(SHELL, 64),
  // Halves overlap by a hair so no crack shows down the front seam when assembled.
  shellA: new THREE.LatheGeometry(SHELL, 32, -0.004, Math.PI + 0.008), // +x half
  shellB: new THREE.LatheGeometry(SHELL, 32, Math.PI - 0.004, Math.PI + 0.008), // -x half
  inner: new THREE.LatheGeometry(INNER, 48, Math.PI / 4, Math.PI * 1.5), // cutaway facing the camera
  shellCut: new THREE.LatheGeometry(SHELL, 48, Math.PI / 4, Math.PI * 1.5), // outer wall with the same cutaway
  gap: new THREE.LatheGeometry(SHELL.map((p) => new THREE.Vector2(p.x * 0.95, p.y * 0.985)), 48, Math.PI / 4, Math.PI * 1.5), // the vacuum between walls
  cap: new THREE.CylinderGeometry(0.38, 0.38, 0.34, 48),
  grip: new THREE.CylinderGeometry(0.387, 0.387, 0.1, 40), // faceted band = knurled grip
  thread: new THREE.TorusGeometry(0.335, 0.009, 6, 48),
  loop: new THREE.TorusGeometry(0.2, 0.035, 12, 32, Math.PI),
  screen: new THREE.CylinderGeometry(0.386, 0.386, 0.2, 48, 1, true, -0.9, 1.8),
  seal: new THREE.TorusGeometry(0.34, 0.025, 12, 48),
  base: new THREE.CylinderGeometry(0.44, 0.44, 0.05, 48),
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

// Teardown timeline: scroll progress s (0..1) → how far each part has moved out. Everything returns home from s=0.8.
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
const back = (s: number) => 1 - smooth(0.8, 0.95, s);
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
