export const GOAL_PRESETS_ML = [2500, 3000, 4000];

/**
 * Total ml drunk from a series of bottle level readings (ml).
 * Only drops count; a rise is a refill and is never subtracted or added.
 */
export function consumedFromReadings(readings: number[]): number {
  let total = 0;
  for (let i = 1; i < readings.length; i++) {
    const drop = readings[i - 1] - readings[i];
    if (drop > 0) total += drop;
  }
  return total;
}

export function refillsFromReadings(readings: number[]): number {
  let count = 0;
  for (let i = 1; i < readings.length; i++) if (readings[i] > readings[i - 1]) count++;
  return count;
}

/** Fraction of the daily goal reached, 0–1. */
export function progress(consumedMl: number, goalMl: number): number {
  return goalMl > 0 ? Math.min(1, consumedMl / goalMl) : 0;
}

export const formatLitres = (ml: number) => `${(ml / 1000).toFixed(ml % 100 ? 2 : 1)} L`;
