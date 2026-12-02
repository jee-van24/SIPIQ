"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { addToCart } from "../../cart/actions";
import { ProductVisual } from "@/components/ProductVisual";
import { setColorway, useColorway } from "@/lib/colorway";
import { findVariant, formatPrice, type Product } from "@/lib/products";

export function ProductForm({ product }: { product: Product }) {
  const colorway = useColorway();
  const [picked, setPicked] = useState<string | null>(null);
  const [size, setSize] = useState(product.sizes?.[0]?.label);
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<"idle" | "added" | string>("idle");
  const [pending, startTransition] = useTransition();

  // Bottles open in the colour the visitor already picked on the home page (the site colorway).
  const colorName =
    picked ?? ((product.kind === "bottle" && product.colors.find((c) => c.name.toLowerCase() === colorway.id)?.name) || product.colors[0]?.name);
  const color = product.colors.find((c) => c.name === colorName) ?? product.colors[0];
  const variant = color && findVariant(product, color.name, size);
  const price = variant?.price ?? product.price;

  function add() {
    if (!variant) return;
    startTransition(async () => {
      const res = await addToCart(variant.id, qty);
      setStatus(res.error ?? "added");
    });
  }

  const chip = (active: boolean) => `rounded-full border px-4 py-2 text-sm ${active ? "border-fg bg-fg text-bg" : "border-border"}`;

  return (
    <div className="mt-6 grid gap-12 md:grid-cols-2">
      <ProductVisual product={product} color={color} size={size} />

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
          <p className="mt-2 text-2xl">{formatPrice(price)}</p>
          <p className="mt-4 text-muted">{product.blurb}</p>
        </div>

        {color && (
          <fieldset>
            <legend className="mb-3 text-sm">
              Color: <span className="font-medium">{color.name}</span>
            </legend>
            <div className="flex gap-3">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => {
                    setPicked(c.name);
                    setStatus("idle");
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
        )}

        {product.sizes && (
          <fieldset>
            <legend className="mb-3 text-sm">Size</legend>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s.label}
                  onClick={() => {
                    setSize(s.label);
                    setStatus("idle");
                  }}
                  aria-pressed={s.label === size}
                  className={chip(s.label === size)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            Qty
            <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="rounded-md border border-border bg-bg px-2 py-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <button
            onClick={add}
            disabled={!variant?.available || pending}
            className="flex-1 rounded-full bg-accent px-6 py-3 font-medium text-accent-fg disabled:opacity-50"
          >
            {!variant?.available ? "Sold out" : pending ? "Adding…" : `Add to cart · ${formatPrice(price * qty)}`}
          </button>
        </div>
        <p aria-live="polite" className={`min-h-6 text-sm ${status === "added" ? "text-success" : "text-red-600"}`}>
          {status === "added" ? (
            <>
              Added to cart.{" "}
              <Link href="/cart" className="underline">
                View cart
              </Link>
            </>
          ) : status !== "idle" ? (
            status
          ) : null}
        </p>
      </div>
    </div>
  );
}
