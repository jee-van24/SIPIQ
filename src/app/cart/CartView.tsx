import Link from "next/link";
import { setLineQty } from "./actions";
import { formatPrice } from "@/lib/products";
import { getCart } from "@/lib/catalog";

// Server-rendered from the cart cookie and live database prices. The buttons are plain forms, so they work before any JS loads.
export async function CartView() {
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

  const qtyButton = (lineId: string, qty: number, label: string, text: string) => (
    <form action={setLineQty.bind(null, lineId, qty)}>
      <button aria-label={label} className="px-3 py-1">
        {text}
      </button>
    </form>
  );

  return (
    <div className="mt-10">
      <ul className="divide-y divide-border border-y border-border">
        {lines.map((l) => {
          return (
            <li key={l.id} className="flex flex-wrap items-center gap-4 py-5">
              <div className="flex-1">
                <Link href={`/shop/${l.handle}`} className="font-medium">
                  {l.title}
                </Link>
                {l.variant && <p className="text-sm text-muted">{l.variant}</p>}
                {l.quantity > l.stock && (
                  <p className="text-sm text-red-600">{l.stock ? `Only ${l.stock} left: please lower the quantity.` : "Sold out: please remove it."}</p>
                )}
              </div>
              <div className="flex items-center rounded-full border border-border">
                {qtyButton(l.id, l.quantity - 1, `Decrease ${l.title}`, "−")}
                <span className="w-6 text-center text-sm">{l.quantity}</span>
                {l.quantity < Math.min(10, l.stock) && qtyButton(l.id, l.quantity + 1, `Increase ${l.title}`, "+")}
              </div>
              <p className="w-20 text-right font-medium">{formatPrice(l.total)}</p>
              <form action={setLineQty.bind(null, l.id, 0)}>
                <button className="text-sm text-muted underline">Remove</button>
              </form>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex justify-between text-lg">
        <span>Subtotal</span>
        <span className="font-semibold">{formatPrice(subtotal)}</span>
      </div>
      <p className="mt-1 text-sm text-muted">Prices include GST. Free shipping across India. Launch offer applied at checkout.</p>
      <Link href="/checkout" className="mt-8 block w-full rounded-full bg-accent px-6 py-3 text-center font-medium text-accent-fg">
        Checkout
      </Link>
      <p className="mt-3 text-center text-sm text-muted">
        By placing an order you agree to our{" "}
        <Link href="/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/refunds" className="underline">
          Refund policy
        </Link>
        .
      </p>
    </div>
  );
}
