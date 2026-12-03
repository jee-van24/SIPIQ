import test from "node:test";
import assert from "node:assert/strict";
import { parseCart, withAdded, withQty } from "./cart.ts";
import { canMove, isUtr, PAY_MINUTES, payDeadline, upiLink, whatsappLink } from "./orders.ts";

test("parseCart drops anything malformed or duplicated", () => {
  assert.deepEqual(parseCart(undefined), []);
  assert.deepEqual(parseCart("not json"), []);
  assert.deepEqual(parseCart('{"a":1}'), []);
  assert.deepEqual(
    parseCart(JSON.stringify([["SIPIQ-GLA-500ML", 2], ["bad id!", 1], ["LID-MID", 0], ["LID-MID", 11], ["CBL-BLA", 1.5], ["SIPIQ-GLA-500ML", 3], ["CBL-BLA", 1]])),
    [["SIPIQ-GLA-500ML", 2], ["CBL-BLA", 1]],
  );
});

test("adding caps at 10, setting 0 removes", () => {
  let c = withAdded([], "A", 4);
  c = withAdded(c, "A", 9);
  assert.deepEqual(c, [["A", 10]]);
  c = withAdded(c, "B", 1);
  assert.deepEqual(withQty(c, "A", 0), [["B", 1]]);
  assert.deepEqual(withQty(c, "B", 3), [["A", 10], ["B", 3]]);
});

test("orders only move forward, and can't be cancelled once shipped", () => {
  assert.ok(canMove("awaiting_payment", "confirmed"));
  assert.ok(canMove("packed", "cancelled"));
  assert.ok(!canMove("shipped", "cancelled"));
  assert.ok(!canMove("confirmed", "awaiting_payment"));
  assert.ok(!canMove("nonsense", "confirmed"));
});

test("UPI link carries payee, amount and order id", () => {
  assert.equal(
    upiLink({ upiId: "sipiq@okaxis", payee: "SIPIQ Store", amount: 1699, orderId: "SIPIQ-123456" }),
    "upi://pay?pa=sipiq%40okaxis&pn=SIPIQ%20Store&am=1699.00&cu=INR&tn=SIPIQ-123456",
  );
  assert.ok(isUtr("412345678901"));
  assert.ok(!isUtr("41234567890"));
});

test("WhatsApp link adds India's country code once", () => {
  assert.equal(whatsappLink("+919876543210", "Hi there"), "https://wa.me/919876543210?text=Hi%20there");
  assert.equal(whatsappLink("9876543210", "x"), "https://wa.me/919876543210?text=x");
});

test("the UPI payment window closes PAY_MINUTES after the order", () => {
  assert.equal(PAY_MINUTES, 5);
  assert.equal(payDeadline("2026-12-03T10:00:00Z"), Date.parse("2026-12-03T10:05:00Z"));
  assert.equal(payDeadline(new Date("2026-12-03T10:00:00Z")), Date.parse("2026-12-03T10:05:00Z"));
});
