"use client";
import Link from "next/link";
import { useState } from "react";
import { ProductVisual } from "@/components/ProductVisual";
import { cart } from "@/lib/cart";
import { setColorway } from "@/lib/colorway";
import { formatPrice, type Product } from "@/lib/products";

export function ProductForm({ product }: { product: Product }) {
  const [color, setColor] = useState(product.colors[0]);
  const [size, setSize] = useState(product.sizes?.[0]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const unitPrice = product.price + (size?.extra ?? 0);

  function addToCart() {
    cart.add({ slug: product.slug, name: product.name, color: color.name, size: size?.label, unitPrice }, qty);
    setAdded(true);
  }

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm ${active ? "border-fg bg-fg text-bg" : "border-border"}`;

  return (
    <div className="mt-6 grid gap-12 md:grid-cols-2">
      <ProductVisual product={product} color={color.hex} />

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
          <p className="mt-2 text-2xl">{formatPrice(unitPrice)}</p>
          <p className="mt-4 text-muted">{product.blurb}</p>
        </div>

        <fieldset>
          <legend className="mb-3 text-sm">
            Color: <span className="font-medium">{color.name}</span>
          </legend>
          <div className="flex gap-3">
            {product.colors.map((c) => (
              <button
                key={c.name}
                onClick={() => {
                  setColor(c);
                  if (product.kind === "bottle") setColorway(c.name.toLowerCase());
                }}
                aria-label={c.name}
                aria-pressed={c.name === color.name}
                className={`h-9 w-9 rounded-full border-2 ${c.name === color.name ? "border-fg" : "border-border"}`}
                style={{ background: c.hex }}
              />
            ))}
          </div>
        </fieldset>

        {product.sizes && (
          <fieldset>
            <legend className="mb-3 text-sm">Size</legend>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button key={s.label} onClick={() => setSize(s)} aria-pressed={s === size} className={chip(s === size)}>
                  {s.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            Qty
            <select
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="rounded-md border border-border bg-bg px-2 py-2"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <button onClick={addToCart} className="flex-1 rounded-full bg-accent px-6 py-3 font-medium text-accent-fg">
            Add to cart · {formatPrice(unitPrice * qty)}
          </button>
        </div>
        <p aria-live="polite" className="min-h-6 text-sm text-success">
          {added && (
            <>
              Added to cart.{" "}
              <Link href="/cart" className="underline">
                View cart
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
