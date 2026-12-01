export type TempUnit = "C" | "F";

export const formatTemp = (c: number, unit: TempUnit = "C") =>
  unit === "F" ? `${Math.round((c * 9) / 5 + 32)}°F` : `${Math.round(c)}°C`;

/** The sensor's tolerance: level changes smaller than this are treated as noise. */
export const NOISE_ML = 10;

/** Average of the last 5 readings once the water is still (they agree within the noise band), else null while it moves. */
export function settledLevel(readings: number[], noise = NOISE_ML): number | null {
  const last = readings.slice(-5);
  if (last.length < 5 || Math.max(...last) - Math.min(...last) > noise * 2) return null;
  return last.reduce((a, b) => a + b, 0) / last.length;
}

/** A settled fall in level is a sip, a rise is a refill; anything inside the noise band is ignored. */
export function classifyChange(prevMl: number, nextMl: number, noise = NOISE_ML) {
  const d = nextMl - prevMl;
  if (Math.abs(d) <= noise) return null;
  return d < 0 ? { kind: "sip" as const, ml: -d } : { kind: "refill" as const, ml: d };
}
