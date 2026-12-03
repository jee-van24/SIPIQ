import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import QRCode from "qrcode";
import { CopyButton, Countdown } from "./PayClient";
import { UtrForm } from "./UtrForm";
import { Page } from "@/components/Page";
import { currentUser } from "@/lib/auth/server";
import { brand } from "@/lib/brand";
import { getOrder, type Order } from "@/lib/db";
import { expireUnpaid } from "@/lib/expire";
import { PAY_MINUTES, payWindow, upiLink } from "@/lib/orders";
import { formatPrice } from "@/lib/products";

export const metadata: Metadata = { title: "Pay by UPI" };

const steps = ["Scan the code, or tap the button on your phone", "Pay the exact amount in your UPI app", "Paste the 12-digit reference below"];

function TimeUp({ order }: { order: Order }) {
  return (
    <div className="rise card mx-auto mt-12 max-w-xl p-8 text-center">
      <p className="font-display text-6xl">⏳</p>
      <h2 className="mt-4 font-display text-3xl font-bold">Time&apos;s up</h2>
      <p className="mt-3 text-muted">
        We didn&apos;t get a UPI reference within {PAY_MINUTES} minutes, so order {order.id} was cancelled and its items went back on the shelf.
      </p>
      <p className="mt-3 text-sm text-muted">
        Already paid? <Link href="/contact" className="text-accent underline">Send us your UPI reference</Link> and we&apos;ll restore your order or refund you.
      </p>
      <Link href="/shop" className="btn mt-8">
        Back to the shop
      </Link>
    </div>
  );
}

async function Pay({ params }: { params: PageProps<"/checkout/pay/[id]">["params"] }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) redirect(`/login?next=/checkout/pay/${id}`);
  let order = await getOrder(user.id, id);
  if (!order) notFound();
  const { now, deadline, closed } = payWindow(order.created_at);
  if (order.status === "awaiting_payment" && !order.upi_ref && closed) {
    await expireUnpaid();
    order = (await getOrder(user.id, id))!;
  }
  if (order.status === "cancelled" && order.payment === "upi" && !order.upi_ref) return <TimeUp order={order} />;
  if (order.status !== "awaiting_payment" || order.upi_ref) redirect(`/checkout/thanks/${id}`);

  const upiId = process.env.UPI_ID!;
  const link = upiLink({ upiId, payee: process.env.UPI_PAYEE ?? brand.name, amount: order.total, orderId: order.id });
  const qr = await QRCode.toString(link, { type: "svg", margin: 1, width: 240, color: { dark: "#0c2723", light: "#ffffff" } });
  return (
    <div className="mt-12 grid items-start gap-8 md:grid-cols-[1fr_1.1fr]">
      <section aria-label="Scan to pay" className="rise card p-6 text-center md:p-8" style={{ "--i": 2 } as React.CSSProperties}>
        <p className="text-sm text-muted">Amount</p>
        <p className="font-display text-5xl font-bold">{formatPrice(order.total)}</p>
        {/* Our own generated SVG, not user input. */}
        <div className="mx-auto mt-6 w-[240px] overflow-hidden rounded-2xl bg-white p-2 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.35)]" dangerouslySetInnerHTML={{ __html: qr }} />
        <a href={link} className="btn mt-6 w-full md:hidden">
          Open UPI app
        </a>
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <span className="text-muted">UPI ID</span>
          <strong className="select-all">{upiId}</strong>
          <CopyButton text={upiId} />
        </div>
        <p className="mt-2 text-sm text-muted">
          Add <strong className="text-fg">{order.id}</strong> as the note
        </p>
      </section>

      <section aria-label="Payment steps" className="rise space-y-8" style={{ "--i": 3 } as React.CSSProperties}>
        <Countdown deadline={deadline} serverNow={now} total={PAY_MINUTES * 60_000} />
        <ol className="space-y-4">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-fg font-display font-bold text-bg">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        <div className="card p-6">
          <UtrForm orderId={order.id} />
        </div>
        <p className="text-sm text-muted">
          If no reference arrives in {PAY_MINUTES} minutes, the order is cancelled automatically and nothing is charged. We confirm payments by hand, usually within a few hours.
        </p>
      </section>
    </div>
  );
}

export default function PayPage({ params }: PageProps<"/checkout/pay/[id]">) {
  return (
    <Page eyebrow="Last step" title="Complete your payment" intro={`Pay by UPI within ${PAY_MINUTES} minutes to confirm your order.`} width="max-w-6xl">
      <Suspense fallback={<p className="mt-12 text-muted">Getting your payment ready…</p>}>
        <Pay params={params} />
      </Suspense>
    </Page>
  );
}
