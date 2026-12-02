import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@/lib/auth/server";
import { getOrder, getReview } from "@/lib/db";
import QRCode from "qrcode";
import { Timeline } from "@/components/orders/Timeline";
import { brand } from "@/lib/brand";
import type { Order } from "@/lib/db";
import { upiLink } from "@/lib/orders";
import { formatPrice } from "@/lib/products";
import { ReviewForm } from "./ReviewForm";
import { UtrForm } from "./UtrForm";

export const metadata: Metadata = { title: "Your order" };

// Postgres returns `date` columns as Date objects; format in India time either way.
const longDate = (d: string | Date) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });

function headline(o: Order) {
  switch (o.status) {
    case "awaiting_payment":
      return <>Your order is reserved for 48 hours. Pay <strong>{formatPrice(o.total)}</strong> by UPI to confirm it.</>;
    case "confirmed":
      return o.payment === "cod" ? <>Your order is confirmed. Please keep <strong>{formatPrice(o.total)}</strong> ready to pay on delivery.</> : "Payment received. Your order is confirmed and will be packed soon.";
    case "packed":
      return "Your order is packed and will ship soon.";
    case "shipped":
      return o.arrives_by ? <>Your order has shipped and should arrive by <strong>{longDate(o.arrives_by)}</strong>.</> : "Your order has shipped.";
    case "delivered":
      return "Your order has been delivered. Enjoy!";
    case "cancelled":
      return "This order was cancelled. If you paid, the money will be refunded to the same UPI account.";
  }
}

async function PayByUpi({ order }: { order: Order }) {
  const link = upiLink({ upiId: process.env.UPI_ID!, payee: process.env.UPI_PAYEE ?? brand.name, amount: order.total, orderId: order.id });
  const qr = await QRCode.toString(link, { type: "svg", margin: 1, width: 220 });
  return (
    <section aria-label="Pay by UPI" className="mx-auto mt-8 max-w-md rounded-2xl border border-border p-6">
      {/* Our own generated SVG, not user input. */}
      <div className="mx-auto w-[220px] overflow-hidden rounded-lg bg-white" dangerouslySetInnerHTML={{ __html: qr }} />
      <p className="mt-3 text-sm text-muted">Scan with any UPI app, or on your phone:</p>
      <a href={link} className="mt-3 block rounded-full bg-accent px-6 py-3 font-medium text-accent-fg">
        Pay {formatPrice(order.total)} with a UPI app
      </a>
      <p className="mt-3 text-sm text-muted">
        UPI ID <strong className="select-all">{process.env.UPI_ID}</strong> · add <strong>{order.id}</strong> as the note
      </p>
      <UtrForm orderId={order.id} sent={order.upi_ref} />
    </section>
  );
}

async function Review({ userId, orderId }: { userId: string; orderId: string }) {
  const review = await getReview(userId, orderId);
  return <ReviewForm orderId={orderId} rating={review?.rating} body={review?.body} />;
}

async function Thanks({ params }: { params: PageProps<"/checkout/thanks/[id]">["params"] }) {
  const user = await currentUser();
  if (!user) redirect("/login?next=/orders");
  const order = await getOrder(user.id, (await params).id);
  if (!order) notFound();
  return (
    <>
      <p className="font-medium text-accent">Order {order.id}</p>
      <h1 className="mt-3 font-display text-5xl font-bold tracking-tight md:text-6xl">Thank you, {order.name.split(" ")[0]}!</h1>
      <div className="mt-6 flex justify-center">
        <Timeline status={order.status} payment={order.payment} />
      </div>
      <p className="mt-6 text-lg">{headline(order)}</p>
      {order.status === "shipped" && order.tracking_url && (
        <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-full bg-accent px-6 py-3 font-medium text-accent-fg">
          Track your parcel{order.courier ? ` (${order.courier})` : ""}
        </a>
      )}
      {order.status === "awaiting_payment" && <PayByUpi order={order} />}
      <p className="mt-4 text-muted">Updates go to {order.email}.</p>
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
      {order.status === "delivered" && <Review userId={user.id} orderId={order.id} />}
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
