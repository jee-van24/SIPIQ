import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@/lib/auth/server";
import { getOrder } from "@/lib/db";
import { formatPrice } from "@/lib/products";

export const metadata: Metadata = { title: "Thank you for your order" };

// Postgres returns `date` columns as Date objects; format in India time either way.
const longDate = (d: string | Date) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });

async function Thanks({ params }: { params: PageProps<"/checkout/thanks/[id]">["params"] }) {
  const user = await currentUser();
  if (!user) redirect("/login?next=/orders");
  const order = await getOrder(user.id, (await params).id);
  if (!order) notFound();
  return (
    <>
      <p className="font-medium text-accent">Order {order.id}</p>
      <h1 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-6xl">Thank you, {order.name.split(" ")[0]}!</h1>
      <p className="mt-6 text-lg">
        Your order has shipped and should arrive by <strong>{longDate(order.arrives_by)}</strong> (3–5 business days).
      </p>
      <p className="mt-2 text-muted">
        Updates go to {order.email} and {order.phone}.
      </p>
      <ul className="mt-10 divide-y divide-border border-y border-border text-left">
        {order.items.map((i) => (
          <li key={i.title + i.variant} className="flex justify-between gap-4 py-3">
            <span>
              {i.quantity} × {i.title}
              {i.variant && <span className="text-muted"> · {i.variant}</span>}
            </span>
            <span>{formatPrice(i.total)}</span>
          </li>
        ))}
        {order.discount > 0 && (
          <li className="flex justify-between py-3 text-accent">
            <span>Launch offer</span>
            <span>−{formatPrice(order.discount)}</span>
          </li>
        )}
        <li className="flex justify-between py-3 font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </li>
      </ul>
      <p className="mt-6 text-sm text-muted">Demo store: no payment was taken and nothing will actually be shipped.</p>
    </>
  );
}

export default function ThanksPage({ params }: PageProps<"/checkout/thanks/[id]">) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-20 text-center">
      <Suspense fallback={<p className="text-muted">Loading your order…</p>}>
        <Thanks params={params} />
      </Suspense>
      <div className="mt-10 flex justify-center gap-3">
        <Link href="/orders" className="rounded-full border border-border px-6 py-3 font-medium">
          My orders
        </Link>
        <Link href="/shop" className="rounded-full bg-accent px-6 py-3 font-medium text-accent-fg">
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
