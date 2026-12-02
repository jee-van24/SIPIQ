import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "./CartView";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Your cart</h1>
      <Suspense fallback={<p className="mt-10 text-muted">Loading your cart…</p>}>
        <CartView />
      </Suspense>
    </div>
  );
}
