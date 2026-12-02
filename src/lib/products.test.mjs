import test from "node:test";
import assert from "node:assert/strict";
import { byShopOrder, findVariant, toProduct } from "./products.ts";
import { colorways } from "./colorways.ts";

const variant = (id, color, size, price, stock = 5) => ({ id: `V${id}`, color, size, price, stock });
const bottle = toProduct({
  handle: "sipiq",
  title: "SIPIQ Smart Bottle",
  description: "Smart bottle",
  variants: ["Glacier", "Lilac", "Blush", "Sage"].flatMap((c, i) => [
    variant(i * 10 + 1, c, "500 ml", 1999),
    variant(i * 10 + 2, c, "750 ml", 2199, c === "Sage" ? 0 : 5),
    variant(i * 10 + 3, c, "1 L", 2399),
  ]),
});

test("bottle colours match the site colorways, with their swatch colours", () => {
  assert.deepEqual(
    bottle.colors.map((c) => c.name.toLowerCase()),
    colorways.map((c) => c.id),
  );
  assert.equal(bottle.colors[1].hex, "#a98ee6");
});

test("cheapest price overall and per size", () => {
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
  assert.equal(findVariant(bottle, "Lilac", "750 ml").id, "V12");
  assert.equal(findVariant(bottle, "Sage", "750 ml").available, false);
  assert.equal(findVariant(bottle, "Teal", "750 ml"), undefined);
});

test("unknown products still render and sort after the known ones", () => {
  const extra = toProduct({ handle: "gift-card", title: "Gift card", description: "A gift", variants: [variant(99, "Default", null, 500)] });
  assert.equal(extra.kind, "accessory");
  assert.equal(extra.blurb, "A gift");
  assert.equal(extra.sizes, undefined);
  assert.deepEqual([extra, bottle].sort(byShopOrder).map((p) => p.slug), ["sipiq", "gift-card"]);
});
