import { createHmac, timingSafeEqual } from "node:crypto";

/** True if `header` (X-Shopify-Hmac-Sha256) is the base64 HMAC-SHA256 of the raw request body under `secret`. */
export function verifyShopifyHmac(rawBody: string, header: string | null, secret: string): boolean {
  if (!header || !secret) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(rawBody, "utf8").digest("base64"));
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
