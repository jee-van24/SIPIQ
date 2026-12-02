import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminForm } from "../../AdminForm";
import { moveOrderAction } from "../../actions";
import { Timeline } from "@/components/orders/Timeline";
import { requireAdmin } from "@/lib/auth/admin";
import { adminGetOrder } from "@/lib/db";
import { statusLine } from "@/lib/notify";
import { businessDaysFrom, NEXT, STATUS_LABEL, whatsappLink, type Status } from "@/lib/orders";
import { formatPrice } from "@/lib/products";

const input = "rounded-md border border-border bg-bg px-3 py-2 text-sm";
// Server component: renders once per request, so "now" is stable for the page.
const defaultArrival = () => businessDaysFrom(Date.now(), 5);
const STEP_LABEL: Partial<Record<Status, string>> = {
  confirmed: "Confirm payment received",
  packed: "Mark packed",
  shipped: "Mark shipped",
  delivered: "Mark delivered",
  cancelled: "Cancel order & restock",
};

async function Order({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  await requireAdmin();
  const o = await adminGetOrder((await params).id);
  if (!o) notFound();
  const firstName = o.name.split(" ")[0];
  return (
    <>
      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{o.id}</h1>
        <p className="text-2xl font-semibold">{formatPrice(o.total)}</p>
      </div>
      <div className="mt-3">
        <Timeline status={o.status} payment={o.payment} />
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="font-semibold">Customer</h2>
          <p className="mt-2">
            {o.name}
            <br />
            <a href={`mailto:${o.email}`} className="underline">{o.email}</a> · <a href={`tel:${o.phone}`} className="underline">{o.phone}</a>
            <br />
            {o.address}, {o.pin}
          </p>
          <h2 className="mt-6 font-semibold">Items</h2>
          <ul className="mt-2 divide-y divide-border border-y border-border text-sm">
            {o.items.map((i) => (
              <li key={i.title + i.variant} className="flex justify-between py-2">
                <span>
                  {i.quantity} × {i.title} {i.variant && <span className="text-muted">· {i.variant}</span>}
                </span>
                <span>{formatPrice(i.total)}</span>
              </li>
            ))}
            {o.discount > 0 && (
              <li className="flex justify-between py-2 text-accent">
                <span>Launch offer</span>
                <span>−{formatPrice(o.discount)}</span>
              </li>
            )}
          </ul>
          <p className="mt-4 text-sm">
            Payment: <strong>{o.payment === "cod" ? `Cash on delivery (collect ${formatPrice(o.total)})` : "UPI"}</strong>
            {o.payment === "upi" && <> · Reported UPI ref: <strong className="select-all">{o.upi_ref ?? "not yet"}</strong></>}
          </p>
          {o.courier && (
            <p className="mt-2 text-sm">
              Shipped with {o.courier}
              {o.tracking_url && (
                <> · <a href={o.tracking_url} target="_blank" rel="noopener noreferrer" className="underline">tracking</a></>
              )}
            </p>
          )}
        </section>

        <section className="space-y-6">
          <h2 className="font-semibold">Next step</h2>
          {o.status === "awaiting_payment" && (
            <p className="text-sm text-muted">Check your bank or UPI app for {formatPrice(o.total)} with note {o.id}{o.upi_ref && ` or ref ${o.upi_ref}`} before confirming.</p>
          )}
          {NEXT[o.status].map((to) =>
            to === "shipped" ? (
              <AdminForm key={to} action={moveOrderAction.bind(null, o.id, o.status, to)} submit={STEP_LABEL[to]!} className="grid gap-2">
                <input name="courier" required placeholder="Courier (e.g. Delhivery)" className={input} />
                <input name="tracking_url" type="url" placeholder="Tracking link (https://…)" className={input} />
                <label className="text-sm text-muted">
                  Expected delivery <input name="arrives_by" type="date" required defaultValue={defaultArrival()} className={input} />
                </label>
              </AdminForm>
            ) : (
              <AdminForm
                key={to}
                action={moveOrderAction.bind(null, o.id, o.status, to)}
                submit={STEP_LABEL[to]!}
                danger={to === "cancelled"}
                confirm={to === "cancelled" ? `Cancel ${o.id}? Stock goes back and the customer is emailed.` : undefined}
              />
            ),
          )}
          {!NEXT[o.status].length && <p className="text-sm text-muted">{STATUS_LABEL[o.status]}: nothing left to do.</p>}

          <div>
            <h2 className="font-semibold">Message on WhatsApp</h2>
            <p className="mt-1 text-sm text-muted">Opens WhatsApp with the message typed; you press send. Free, from your own number.</p>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <a href={whatsappLink(o.phone, `Hi ${firstName}, ${statusLine(o)}`)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-border px-4 py-2">
                Send current status
              </a>
              <a href={whatsappLink(o.phone, `Hi ${firstName}, this is SIPIQ about your order ${o.id}. `)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-border px-4 py-2">
                Write a message
              </a>
            </div>
          </div>
        </section>
      </div>
      <Link href="/admin" className="mt-10 inline-block text-sm underline">← All orders</Link>
    </>
  );
}

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<p className="mt-8 text-muted">Loading…</p>}>
      <Order params={params} />
    </Suspense>
  );
}
