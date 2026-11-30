import test from "node:test";
import assert from "node:assert/strict";
import { consumedFromReadings, refillsFromReadings, progress, formatLitres } from "./hydration.ts";

test("refills never count as drinking", () => {
  // 750 → drink 250 → drink 250 → refill to 750 → drink 500
  const readings = [750, 500, 250, 750, 250];
  assert.equal(consumedFromReadings(readings), 1000);
  assert.equal(refillsFromReadings(readings), 1);
});

test("progress reaches and caps at 100%", () => {
  assert.equal(progress(1500, 3000), 0.5);
  assert.equal(progress(3000, 3000), 1);
  assert.equal(progress(4200, 3000), 1);
  assert.equal(progress(100, 0), 0);
});

test("litre formatting", () => {
  assert.equal(formatLitres(2500), "2.5 L");
  assert.equal(formatLitres(1250), "1.25 L");
});
