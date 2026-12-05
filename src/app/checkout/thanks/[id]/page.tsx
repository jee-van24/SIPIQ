import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { FeedbackForm } from "./FeedbackForm";
import { ReviewForm } from "./ReviewForm";
import { Page } from "@/components/Page";
import { Timeline } from "@/components/orders/Timeline";
import { currentUser } from "@/lib/auth/server";
import { getFeedback, getOrder, getReview, type Order } from "@/lib/db";
import { telegramLink } from "@/lib/notify";
import { formatPrice } from "@/lib/products";

export const metadata: Metadata = { title: "Your order" };

// Postgres returns `date` columns as Date objects; format in India time either way.
const longDate = (d: string | Date) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });
const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

function headline(o: Order) {
  switch (o.status) {
    case "awaiting_payment":
      return "We've got your UPI reference and are matching your payment. You'll get an email the moment it's confirmed.";
    case "confirmed":
      return o.payment === "cod" ? <>Your order is confirmed. Please keep <strong className="text-fg">{formatPrice(o.total)}</strong> ready to pay on delivery.</> : "Payment received. Your order is confirmed and will be packed soon.";
    case "packed":
      return "Your order is packed and will ship soon.";
    case "shipped":
      return o.arrives_by ? <>Your order has shipped and should arrive by <strong className="text-fg">{longDate(o.arrives_by)}</strong>.</> : "Your order has shipped.";
    case "delivered":
      return "Your order has been delivered. Enjoy every sip!";
    case "cancelled":
      return o.payment === "upi" && o.upi_ref ? "This order was cancelled. Your payment will be refunded to the same UPI account." : "This order was cancelled.";
  }
}

/** A tick that draws itself in. */
function Tick({ cancelled }: { cancelled: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={`mx-auto size-20 ${cancelled ? "text-red-600" : "text-accent"}`} aria-hidden>
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="3" className="draw" pathLength={1} />
      <path d={cancelled ? "M22 22l20 20M42 22L22 42" : "M19 33l9 9 17-19"} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="draw [animation-delay:0.45s]" pathLength={1} />
    </svg>
  );
}

async function Thanks({ id }: { id: string }) {
  const user = await currentUser();
  if (!user) redirect(`/login?next=/checkout/thanks/${id}`);
  const order = await getOrder(user.id, id);
  if (!order) notFound();
  if (order.status === "awaiting_payment" && !order.upi_ref) redirect(`/checkout/pay/${id}`);
  const wantsTelegram = !order.telegram_chat && order.status !== "delivered" && order.status !== "cancelled";
  const [feedback, review, tgLink] = await Promise.all([
    getFeedback(user.id, id),
    order.status === "delivered" ? getReview(user.id, id) : null,
    wantsTelegram ? telegramLink(id) : null,
  ]);
  const cancelled = order.status === "cancelled";
  return (
    <>
      <div className="rise mt-8" style={i(1)}>
        <Tick cancelled={cancelled} />
      </div>
      <p className="rise mx-auto mt-6 max-w-xl text-lg text-muted" style={i(2)}>
        {headline(order)}
      </p>
      <div className="rise mt-6 flex justify-center" style={i(3)}>
        <Timeline status={order.status} payment={order.payment} />
      </div>
      {order.status === "shipped" && order.tracking_url && (
        <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="btn mt-6">
          Track your parcel{order.courier ? ` (${order.courier})` : ""}
        </a>
      )}
      {tgLink && (
        <p className="rise mt-6" style={i(3)}>
          <a href={tgLink} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            Get order updates on Telegram
          </a>
          <span className="mt-2 block text-sm text-muted">Opens our bot. Press Start and we&apos;ll message you when it&apos;s dispatched and delivered.</span>
        </p>
      )}

      <div className="mt-12 grid gap-6 text-left md:grid-cols-2">
        <section aria-label="Order summary" className="rise card p-6" style={i(4)}>
          <h2 className="font-display text-2xl font-bold">Summary</h2>
          <ul className="mt-4 divide-y divide-border">
            {order.items.map((it) => (
              <li key={it.title + it.variant} className="flex justify-between gap-4 py-3">
                <span>
                  {it.quantity} × {it.title}
                  {it.variant && <span className="block text-sm text-muted">{it.variant}</span>}
                </span>
                <span>{formatPrice(it.total)}</span>
              </li>
            ))}
            {order.discount > 0 && (
              <li className="flex justify-between py-3 text-accent">
                <span>Launch offer</span>
                <span>−{formatPrice(order.discount)}</span>
              </li>
            )}
            <li className="flex justify-between pt-3 text-lg font-semibold">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </li>
          </ul>
          <p className="mt-4 text-sm text-muted">
            {order.payment === "cod" ? "Cash on delivery" : `UPI${order.upi_ref ? ` · ref ${order.upi_ref}` : ""}`} · updates go to {order.email}
          </p>
        </section>
        <section className="rise card p-6" style={i(5)}>
          {order.status === "delivered" ? (
            <ReviewForm orderId={order.id} rating={review?.rating} body={review?.body} />
          ) : cancelled ? (
            <div>
              <h2 className="font-display text-2xl font-bold">Changed your mind?</h2>
              <p className="mt-2 text-muted">Your cart is a click away, and the launch offer still applies.</p>
              <Link href="/shop" className="btn mt-6">
                Shop again
              </Link>
            </div>
          ) : (
            <FeedbackForm orderId={order.id} rating={feedback?.rating} body={feedback?.body} />
          )}
        </section>
      </div>
    </>
  );
}

async function Title({ params }: { params: PageProps<"/checkout/thanks/[id]">["params"] }) {
  const { id } = await params;
  return (
    <Page eyebrow={`Order ${id}`} title="Thank you!" center width="max-w-4xl">
      <Suspense fallback={<p className="mt-10 text-muted">Loading your order…</p>}>
        <Thanks id={id} />
      </Suspense>
      <div className="mt-10 flex justify-center gap-3">
        <Link href="/orders" className="btn-ghost">
          My orders
        </Link>
        <Link href="/shop" className="btn">
          Keep shopping
        </Link>
      </div>
    </Page>
  );
}

export default function ThanksPage({ params }: PageProps<"/checkout/thanks/[id]">) {
  return (
    <Suspense>
      <Title params={params} />
    </Suspense>
  );
}
