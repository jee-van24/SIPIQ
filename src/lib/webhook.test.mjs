import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifyShopifyHmac } from "./webhook.ts";

const secret = "shhh";
const body = '{"id":1,"title":"SIPIQ"}';
const sign = (b, s = secret) => createHmac("sha256", s).update(b, "utf8").digest("base64");

test("accepts Shopify's signature for the exact body", () => {
  assert.equal(verifyShopifyHmac(body, sign(body), secret), true);
});

test("rejects tampered bodies, wrong secrets and bad headers", () => {
  assert.equal(verifyShopifyHmac(body + " ", sign(body), secret), false);
  assert.equal(verifyShopifyHmac(body, sign(body, "other"), secret), false);
  assert.equal(verifyShopifyHmac(body, null, secret), false);
  assert.equal(verifyShopifyHmac(body, "short", secret), false);
  assert.equal(verifyShopifyHmac(body, sign(body), ""), false);
});
