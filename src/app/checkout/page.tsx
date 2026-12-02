import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckoutForm } from "./CheckoutForm";
import { currentUser } from "@/lib/auth/server";
import { OFFER, discountFor } from "@/lib/offer";
import { formatPrice } from "@/lib/products";
import { getCart } from "@/lib/catalog";

export const metadata: Metadata = { title: "Checkout" };

async function Checkout() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/checkout");
  const { lines, subtotal } = await getCart();
  if (!lines.length)
    return (
      <p className="mt-10 text-muted">
        Your cart is empty.{" "}
        <Link href="/shop" className="text-accent underline">
          Go to the shop
        </Link>
      </p>
    );
  const discount = discountFor(subtotal);
  const total = formatPrice(subtotal - discount);
  return (
    <div className="mt-10 grid gap-12 md:grid-cols-2">
      <section aria-label="Order summary">
        <ul className="divide-y divide-border border-y border-border">
          {lines.map((l) => (
            <li key={l.id} className="flex justify-between gap-4 py-4">
              <div>
                <p className="font-medium">{l.title}</p>
                <p className="text-sm text-muted">
                  {l.variant && `${l.variant} · `}Qty {l.quantity}
                </p>
              </div>
              <p className="font-medium">{formatPrice(l.total)}</p>
            </li>
          ))}
        </ul>
        {discount > 0 && (
          <div className="mt-4 flex justify-between text-accent">
            <span>
              {OFFER.label} ({OFFER.percent}% off)
            </span>
            <span>−{formatPrice(discount)}</span>
          </div>
        )}
        <div className="mt-2 flex justify-between">
          <span className="text-muted">Shipping</span>
          <span>Free</span>
        </div>
        <div className="mt-2 flex justify-between text-lg font-semibold">
          <span>Total (incl. GST)</span>
          <span>{total}</span>
        </div>
      </section>
      <CheckoutForm total={total} name={user.name ?? ""} email={user.email ?? ""} upi={!!process.env.UPI_ID} />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Checkout</h1>
      <Suspense fallback={<p className="mt-10 text-muted">Loading your order…</p>}>
        <Checkout />
      </Suspense>
    </div>
  );
}
