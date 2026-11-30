import test from "node:test";
import assert from "node:assert/strict";
import { formatTemp } from "./hydration.ts";

test("temperature formatting", () => {
  assert.equal(formatTemp(4), "4°C");
  assert.equal(formatTemp(4, "F"), "39°F");
  assert.equal(formatTemp(65, "F"), "149°F");
});
