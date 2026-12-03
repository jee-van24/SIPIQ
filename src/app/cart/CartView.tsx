import Link from "next/link";
import { setLineQty } from "./actions";
import { formatPrice } from "@/lib/products";
import { getCart } from "@/lib/catalog";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

// Server-rendered from the cart cookie and live database prices. The buttons are plain forms, so they work before any JS loads.
export async function CartView() {
  const { lines, subtotal } = await getCart();

  if (!lines.length)
    return (
      <div className="rise card mt-12 p-10 text-center" style={i(2)}>
        <p className="font-display text-5xl">🛒</p>
        <p className="mt-4 font-display text-2xl font-bold">Your cart is empty</p>
        <p className="mt-2 text-muted">Pick a colour, pick a size, and it lands here.</p>
        <Link href="/shop" className="btn mt-6">
          Go to the shop
        </Link>
      </div>
    );

  const qtyButton = (lineId: string, qty: number, label: string, text: string) => (
    <form action={setLineQty.bind(null, lineId, qty)}>
      <button aria-label={label} className="grid size-9 place-items-center rounded-full transition-colors hover:bg-fg hover:text-bg">
        {text}
      </button>
    </form>
  );

  return (
    <div className="mt-12 grid items-start gap-8 md:grid-cols-[1.6fr_1fr]">
      <ul className="space-y-4">
        {lines.map((l, n) => (
          <li key={l.id} className="rise card flex flex-wrap items-center gap-4 p-5" style={i(n + 2)}>
            <div className="min-w-0 flex-1">
              <Link href={`/shop/${l.handle}`} className="font-display text-lg font-semibold hover:text-accent">
                {l.title}
              </Link>
              {l.variant && <p className="text-sm text-muted">{l.variant}</p>}
              {l.quantity > l.stock && (
                <p className="text-sm text-red-600">{l.stock ? `Only ${l.stock} left: please lower the quantity.` : "Sold out: please remove it."}</p>
              )}
            </div>
            <div className="flex items-center rounded-full border border-border bg-bg/60">
              {qtyButton(l.id, l.quantity - 1, `Decrease ${l.title}`, "−")}
              <span className="w-7 text-center text-sm font-medium tabular-nums">{l.quantity}</span>
              {l.quantity < Math.min(10, l.stock) ? qtyButton(l.id, l.quantity + 1, `Increase ${l.title}`, "+") : <span className="size-9" />}
            </div>
            <p className="w-20 text-right font-semibold">{formatPrice(l.total)}</p>
            <form action={setLineQty.bind(null, l.id, 0)}>
              <button className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">Remove</button>
            </form>
          </li>
        ))}
      </ul>
      <aside className="rise card p-6 md:sticky md:top-28" style={i(3)}>
        <div className="flex justify-between text-lg">
          <span>Subtotal</span>
          <span className="font-semibold">{formatPrice(subtotal)}</span>
        </div>
        <p className="mt-2 text-sm text-muted">Prices include GST. Free shipping across India. Any running offer comes off at checkout.</p>
        <Link href="/checkout" className="btn mt-6 w-full">
          Checkout →
        </Link>
        <p className="mt-4 text-center text-xs text-muted">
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
      </aside>
    </div>
  );
}
