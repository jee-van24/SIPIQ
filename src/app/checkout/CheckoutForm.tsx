"use client";
import { useActionState } from "react";
import { placeOrder } from "./actions";

const input = "mt-1 w-full rounded-md border border-border bg-bg px-3 py-2";

export function CheckoutForm({ total, name, email }: { total: string; name: string; email: string }) {
  const [state, action, pending] = useActionState(placeOrder, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm">
        Full name
        <input name="name" required defaultValue={name} autoComplete="name" className={input} />
      </label>
      <label className="block text-sm">
        Email <span className="text-muted">(order and shipping updates)</span>
        <input name="email" type="email" required defaultValue={email} autoComplete="email" className={input} />
      </label>
      <label className="block text-sm">
        Mobile number
        <div className="mt-1 flex">
          <span className="rounded-l-md border border-r-0 border-border bg-fg/5 px-3 py-2 text-muted">+91</span>
          <input name="phone" type="tel" required inputMode="numeric" maxLength={14} autoComplete="tel-national" className={`${input} mt-0 rounded-l-none`} />
        </div>
      </label>
      <label className="block text-sm">
        Delivery address
        <textarea name="address" required rows={3} autoComplete="street-address" className={input} />
      </label>
      <label className="block text-sm">
        PIN code
        <input name="pin" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="postal-code" className={input} />
      </label>
      <p aria-live="polite" className="min-h-5 text-sm text-red-600">
        {state.error}
      </p>
      <button disabled={pending} className="w-full rounded-full bg-accent px-6 py-3 font-medium text-accent-fg disabled:opacity-50">
        {pending ? "Placing order…" : `Confirm order · ${total}`}
      </button>
      <p className="text-center text-sm text-muted">Demo store: no payment is taken and nothing will be shipped.</p>
    </form>
  );
}
