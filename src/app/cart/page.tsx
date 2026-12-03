import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "./CartView";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <Page eyebrow="Almost yours" title="Your cart">
      <Suspense fallback={<p className="mt-12 text-muted">Loading your cart…</p>}>
        <CartView />
      </Suspense>
    </Page>
  );
}
