import test from "node:test";
import assert from "node:assert/strict";
import { byShopOrder, findVariant, toProduct } from "./products.ts";
import { colorways } from "./colorways.ts";

const variant = (id, color, size, amount, available = true) => ({
  id: `gid://shopify/ProductVariant/${id}`,
  availableForSale: available,
  price: { amount },
  selectedOptions: [{ name: "Color", value: color }, ...(size ? [{ name: "Size", value: size }] : [])],
});
const bottle = toProduct({
  handle: "sipiq",
  title: "SIPIQ Smart Bottle",
  description: "Smart bottle",
  availableForSale: true,
  variants: {
    nodes: ["Glacier", "Lilac", "Blush", "Sage"].flatMap((c, i) => [
      variant(i * 10 + 1, c, "500 ml", "1999.0"),
      variant(i * 10 + 2, c, "750 ml", "2199.0", c !== "Sage"),
      variant(i * 10 + 3, c, "1 L", "2399.0"),
    ]),
  },
});

test("bottle colours match the site colorways, with their swatch colours", () => {
  assert.deepEqual(
    bottle.colors.map((c) => c.name.toLowerCase()),
    colorways.map((c) => c.id),
  );
  assert.equal(bottle.colors[1].hex, "#a98ee6");
});

test("prices come from Shopify's decimal strings", () => {
  assert.equal(bottle.price, 1999);
  assert.deepEqual(
    bottle.sizes.map((s) => [s.label, s.ml, s.price]),
    [
      ["500 ml", 500, 1999],
      ["750 ml", 750, 2199],
      ["1 L", 1000, 2399],
    ],
  );
});

test("finds the variant for a colour and size, with its stock", () => {
  assert.equal(findVariant(bottle, "Lilac", "750 ml").id, "gid://shopify/ProductVariant/12");
  assert.equal(findVariant(bottle, "Sage", "750 ml").available, false);
  assert.equal(findVariant(bottle, "Teal", "750 ml"), undefined);
});

test("unknown products still render and sort after the known ones", () => {
  const extra = toProduct({ handle: "gift-card", title: "Gift card", description: "A gift", availableForSale: true, variants: { nodes: [variant(99, "Default", null, "500.0")] } });
  assert.equal(extra.kind, "accessory");
  assert.equal(extra.blurb, "A gift");
  assert.equal(extra.sizes, undefined);
  assert.deepEqual([extra, bottle].sort(byShopOrder).map((p) => p.slug), ["sipiq", "gift-card"]);
});
