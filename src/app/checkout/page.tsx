import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckoutForm } from "./CheckoutForm";
import { Page } from "@/components/Page";
import { currentUser } from "@/lib/auth/server";
import { discountLines, normalizeCode } from "@/lib/offer";
import { formatPrice } from "@/lib/products";
import { getCart } from "@/lib/catalog";

export const metadata: Metadata = { title: "Checkout" };

async function Checkout({ searchParams }: { searchParams: PageProps<"/checkout">["searchParams"] }) {
  const user = await currentUser();
  if (!user) redirect("/login?next=/checkout");
  const { lines, subtotal } = await getCart();
  if (!lines.length)
    return (
      <div className="rise card mt-12 p-10 text-center">
        <p className="font-display text-2xl font-bold">Your cart is empty</p>
        <Link href="/shop" className="btn mt-6">
          Go to the shop
        </Link>
      </div>
    );
  const tried = (await searchParams).code;
  const code = normalizeCode(typeof tried === "string" ? tried : "");
  const discounts = discountLines(subtotal, code);
  const discount = discounts.reduce((sum, d) => sum + d.amount, 0);
  const total = formatPrice(subtotal - discount);
  return (
    <div className="mt-12 grid items-start gap-8 md:grid-cols-[1.3fr_1fr]">
      <CheckoutForm total={total} name={user.name ?? ""} email={user.email ?? ""} upi={!!process.env.UPI_ID} code={code} codeInvalid={!!tried && !code} />
      <section aria-label="Order summary" className="rise card order-first p-6 md:sticky md:top-28 md:order-last" style={{ "--i": 2 } as React.CSSProperties}>
        <h2 className="font-display text-xl font-semibold">Your order</h2>
        <ul className="mt-3 divide-y divide-border">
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
        {discounts.map((d) => (
          <div key={d.label} className="mt-2 flex justify-between text-accent first-of-type:mt-4">
            <span>{d.label}</span>
            <span>−{formatPrice(d.amount)}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between">
          <span className="text-muted">Shipping</span>
          <span>Free</span>
        </div>
        <div className="mt-4 flex justify-between border-t border-border pt-4 text-lg font-semibold">
          <span>Total (incl. GST)</span>
          <span>{total}</span>
        </div>
      </section>
    </div>
  );
}

export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <Page title="Checkout">
      <Suspense fallback={<p className="mt-12 text-muted">Loading your order…</p>}>
        <Checkout searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}
