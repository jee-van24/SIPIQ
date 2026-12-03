"use client";
import { useActionState } from "react";
import { placeOrder } from "./actions";
import { PAY_MINUTES } from "@/lib/orders";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rise card space-y-4 p-6" style={i(n + 1)}>
      <legend className="float-left flex w-full items-center gap-3 font-display text-xl font-semibold">
        <span className="grid size-8 place-items-center rounded-full bg-fg text-sm text-bg">{n}</span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

const option = "flex cursor-pointer gap-4 rounded-2xl border border-border p-4 transition-all hover:border-fg/30 has-[:checked]:border-accent has-[:checked]:bg-accent/5 has-[:checked]:shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-accent)_15%,transparent)]";

export function CheckoutForm({ total, name, email, upi }: { total: string; name: string; email: string; upi: boolean }) {
  const [state, action, pending] = useActionState(placeOrder, {});
  return (
    <form action={action} className="space-y-6">
      <Step n={1} title="Contact">
        <label className="clear-both block text-sm font-medium">
          Full name
          <input name="name" required defaultValue={name} autoComplete="name" className="field" />
        </label>
        <label className="block text-sm font-medium">
          Email <span className="font-normal text-muted">(order and shipping updates)</span>
          <input name="email" type="email" required defaultValue={email} autoComplete="email" className="field" />
        </label>
        <label className="block text-sm font-medium">
          Mobile number
          <div className="field flex items-center gap-2 p-0 pl-4 focus-within:border-accent focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_18%,transparent)]">
            <span className="text-muted">+91</span>
            <input name="phone" type="tel" required inputMode="numeric" maxLength={14} autoComplete="tel-national" className="w-full bg-transparent py-3 pr-4 outline-none" />
          </div>
        </label>
      </Step>
      <Step n={2} title="Delivery">
        <label className="clear-both block text-sm font-medium">
          Address
          <textarea name="address" required rows={3} autoComplete="street-address" className="field" />
        </label>
        <label className="block text-sm font-medium">
          PIN code
          <input name="pin" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="postal-code" className="field block max-w-40" />
        </label>
      </Step>
      <Step n={3} title="Payment">
        <div className="clear-both grid gap-3">
          {upi && (
            <label className={option}>
              <input type="radio" name="payment" value="upi" defaultChecked required className="mt-1 accent-[var(--color-accent)]" />
              <span>
                <span className="font-medium">UPI</span>
                <span className="block text-sm text-muted">
                  GPay, PhonePe, Paytm or any UPI app. Next you&apos;ll get a QR code and {PAY_MINUTES} minutes to pay.
                </span>
              </span>
            </label>
          )}
          <label className={option}>
            <input type="radio" name="payment" value="cod" defaultChecked={!upi} required className="mt-1 accent-[var(--color-accent)]" />
            <span>
              <span className="font-medium">Cash on delivery</span>
              <span className="block text-sm text-muted">Pay in cash or UPI when it arrives.</span>
            </span>
          </label>
        </div>
      </Step>
      <p aria-live="polite" className="min-h-5 text-sm text-red-600">
        {state.error}
      </p>
      <button disabled={pending} className="btn w-full py-4 text-lg">
        {pending ? "Placing order…" : `Place order · ${total}`}
      </button>
    </form>
  );
}
