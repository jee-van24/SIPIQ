import test from "node:test";
import assert from "node:assert/strict";
import { formatTemp } from "./hydration.ts";

test("temperature formatting", () => {
  assert.equal(formatTemp(4), "4°C");
  assert.equal(formatTemp(4, "F"), "39°F");
  assert.equal(formatTemp(65, "F"), "149°F");
});

import { classifyChange, settledLevel } from "./hydration.ts";

test("only still water counts as a reading", () => {
  assert.equal(settledLevel([500, 498, 502]), null); // too few readings
  assert.equal(settledLevel([500, 560, 440, 530, 470]), null); // sloshing
  assert.equal(settledLevel([500, 498, 502, 501, 499]), 500);
});

test("falls are sips, rises are refills, noise is ignored", () => {
  assert.deepEqual(classifyChange(500, 440), { kind: "sip", ml: 60 });
  assert.deepEqual(classifyChange(300, 750), { kind: "refill", ml: 450 });
  assert.equal(classifyChange(500, 492), null);
});
