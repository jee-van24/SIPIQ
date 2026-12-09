import test from "node:test";
import assert from "node:assert/strict";
import { discountFor, discountLines, normalizeCode, offerActive, timeLeft } from "./offer.ts";

const before = Date.parse("2026-12-31T23:59:58+05:30");
const after = Date.parse("2027-01-01T00:00:00+05:30");

test("15% off until 31 Dec 23:59:59 IST, nothing after", () => {
  assert.equal(offerActive(before), true);
  assert.equal(offerActive(after), false);
  assert.equal(discountFor(1999, before), 299); // 299.85 rounds down
  assert.equal(discountFor(2000, before), 300);
  assert.equal(discountFor(1999, after), 0);
});

test("discount codes add to the running offer", () => {
  assert.equal(normalizeCode(" welcome5 "), "WELCOME5");
  assert.equal(normalizeCode("NOPE"), "");
  assert.equal(normalizeCode("constructor"), "");
  assert.equal(discountFor(2000, before, "welcome5"), 400); // 15% + 5%
  assert.equal(discountFor(2000, after, "WELCOME5"), 100); // code alone once the offer ends
  assert.equal(discountFor(2000, before, "nope"), 300);
  assert.deepEqual(discountLines(2000, "WELCOME5", after), [{ label: "Code WELCOME5 (5% off)", amount: 100 }]);
});

test("countdown text", () => {
  assert.equal(timeLeft(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000), "2d 03h 04m 05s");
  assert.equal(timeLeft(-5000), "0d 00h 00m 00s");
});
