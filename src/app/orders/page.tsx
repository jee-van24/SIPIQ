import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/Page";
import { currentUser } from "@/lib/auth/server";
import { listOrders, type Order } from "@/lib/db";
import { expireUnpaid } from "@/lib/expire";
import { STATUS_LABEL } from "@/lib/orders";
import { formatPrice } from "@/lib/products";

export const metadata: Metadata = { title: "My orders" };

const shortDate = (d: string | Date) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

const needsPayment = (o: Order) => o.status === "awaiting_payment" && !o.upi_ref;

function Pill({ o }: { o: Order }) {
  const tone =
    o.status === "cancelled" ? "bg-red-600/10 text-red-600" : needsPayment(o) ? "bg-hot/15 text-hot" : o.status === "delivered" ? "bg-success/15 text-success" : "bg-accent/15 text-accent";
  return (
    <span className={`rounded-full px-3 py-1 text-sm font-medium ${tone}`}>
      {needsPayment(o) ? "Pay now" : o.status === "awaiting_payment" ? "Checking payment" : STATUS_LABEL[o.status]}
      {o.status === "shipped" && o.arrives_by && ` · arrives ${shortDate(o.arrives_by)}`}
    </span>
  );
}

async function Orders() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/orders");
  await expireUnpaid();
  const orders = await listOrders(user.id);
  if (!orders.length)
    return (
      <div className="rise card mt-12 p-10 text-center" style={{ "--i": 2 } as React.CSSProperties}>
        <p className="font-display text-5xl">🫙</p>
        <p className="mt-4 font-display text-2xl font-bold">Nothing here yet</p>
        <p className="mt-2 text-muted">Your first bottle is waiting.</p>
        <Link href="/shop" className="btn mt-6">
          Go to the shop
        </Link>
      </div>
    );
  return (
    <ul className="mt-12 space-y-4">
      {orders.map((o, n) => (
        <li key={o.id} className="rise" style={{ "--i": Math.min(n, 8) + 2 } as React.CSSProperties}>
          <Link
            href={needsPayment(o) ? `/checkout/pay/${o.id}` : `/checkout/thanks/${o.id}`}
            className="card group flex flex-wrap items-center gap-x-6 gap-y-3 p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-20px_rgb(0_0_0/0.4)] md:p-6"
          >
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold">{o.id}</p>
              <p className="truncate text-sm text-muted">
                {shortDate(o.created_at)} · {o.items.map((i) => `${i.quantity} × ${i.title}`).join(", ")}
              </p>
            </div>
            <Pill o={o} />
            <span className="w-20 text-right font-semibold">{formatPrice(o.total)}</span>
            <span aria-hidden className="text-muted transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function OrdersPage() {
  return (
    <Page eyebrow="Your account" title="My orders" intro="Everything you've ordered, and where it is right now." width="max-w-3xl">
      <Suspense fallback={<p className="mt-12 text-muted">Loading your orders…</p>}>
        <Orders />
      </Suspense>
    </Page>
  );
}
