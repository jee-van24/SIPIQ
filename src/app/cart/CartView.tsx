"use client";
import Link from "next/link";
import { cart, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";

export function CartView() {
  const lines = useCart();
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);

  if (!lines.length)
    return (
      <p className="mt-10 text-muted">
        Your cart is empty.{" "}
        <Link href="/shop" className="text-accent underline">
          Go to the shop
        </Link>
      </p>
    );

  return (
    <div className="mt-10">
      <ul className="divide-y divide-border border-y border-border">
        {lines.map((l) => (
          <li key={l.key} className="flex flex-wrap items-center gap-4 py-5">
            <div className="flex-1">
              <Link href={`/shop/${l.slug}`} className="font-medium">
                {l.name}
              </Link>
              <p className="text-sm text-muted">{[l.color, l.size].filter(Boolean).join(" · ")}</p>
            </div>
            <div className="flex items-center rounded-full border border-border">
              <button onClick={() => cart.setQty(l.key, l.qty - 1)} aria-label={`Decrease ${l.name}`} className="px-3 py-1">
                −
              </button>
              <span className="w-6 text-center text-sm">{l.qty}</span>
              <button onClick={() => cart.setQty(l.key, l.qty + 1)} aria-label={`Increase ${l.name}`} className="px-3 py-1">
                +
              </button>
            </div>
            <p className="w-20 text-right font-medium">{formatPrice(l.unitPrice * l.qty)}</p>
            <button onClick={() => cart.remove(l.key)} className="text-sm text-muted underline">
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-between text-lg">
        <span>Subtotal</span>
        <span className="font-semibold">{formatPrice(subtotal)}</span>
      </div>
      <p className="mt-1 text-sm text-muted">Shipping and taxes are calculated at checkout.</p>
      <button disabled className="mt-8 w-full rounded-full bg-accent px-6 py-3 font-medium text-accent-fg opacity-50">
        Checkout coming soon
      </button>
    </div>
  );
}
