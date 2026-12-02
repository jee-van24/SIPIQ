import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@/lib/auth/server";
import { listOrders } from "@/lib/db";
import { formatPrice } from "@/lib/products";

export const metadata: Metadata = { title: "My orders" };

const shortDate = (d: string | Date) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

async function Orders() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/orders");
  const orders = await listOrders(user.id);
  if (!orders.length)
    return (
      <p className="mt-10 text-muted">
        No orders yet.{" "}
        <Link href="/shop" className="text-accent underline">
          Go to the shop
        </Link>
      </p>
    );
  return (
    <ul className="mt-10 divide-y divide-border border-y border-border">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/checkout/thanks/${o.id}`} className="flex flex-wrap items-center justify-between gap-4 py-5 hover:bg-fg/[0.03]">
            <div>
              <p className="font-medium">{o.id}</p>
              <p className="text-sm text-muted">
                {shortDate(o.created_at)} · {o.items.reduce((n, i) => n + i.quantity, 0)} item(s)
              </p>
            </div>
            <span className="rounded-full bg-accent/15 px-3 py-1 text-sm text-accent">Shipped · arrives by {shortDate(o.arrives_by)}</span>
            <span className="font-semibold">{formatPrice(o.total)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">My orders</h1>
      <Suspense fallback={<p className="mt-10 text-muted">Loading your orders…</p>}>
        <Orders />
      </Suspense>
    </div>
  );
}
