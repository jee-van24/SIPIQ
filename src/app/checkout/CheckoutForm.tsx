"use client";
import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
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

// Applying a code reloads the page's data with ?code=…, so the summary and total come from the server.
function DiscountCode({ code, invalid }: { code: string; invalid: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(code);
  const [pending, start] = useTransition();
  const apply = (next: string) => start(() => router.replace(next ? `/checkout?code=${encodeURIComponent(next)}` : "/checkout", { scroll: false }));
  return (
    <div className="clear-both border-t border-border pt-4">
      <label htmlFor="discount-code" className="block text-sm font-medium">
        Discount code <span className="font-normal text-muted">(enter it to see if you can avail an offer)</span>
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="discount-code"
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault(); // Enter here applies the code instead of placing the order
            apply(value.trim());
          }}
          autoComplete="off"
          maxLength={30}
          className="field mt-0 flex-1 font-mono uppercase"
        />
        {code && code === value.trim() ? (
          <button type="button" onClick={() => (setValue(""), apply(""))} disabled={pending} className="btn-ghost px-5">
            Remove
          </button>
        ) : (
          <button type="button" onClick={() => apply(value.trim())} disabled={pending || !value.trim()} className="btn-ghost px-5 disabled:opacity-50">
            {pending ? "Checking…" : "Apply"}
          </button>
        )}
      </div>
      <input type="hidden" name="code" value={code} />
      <p aria-live="polite" className={`mt-2 min-h-5 text-sm ${code ? "text-success" : "text-red-600"}`}>
        {pending ? "" : code ? `${code} applied. Your new total is below.` : invalid ? "That code isn't valid. Check the spelling and try again." : ""}
      </p>
    </div>
  );
}

export function CheckoutForm({ total, name, email, upi, code, codeInvalid }: { total: string; name: string; email: string; upi: boolean; code: string; codeInvalid: boolean }) {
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
        <DiscountCode code={code} invalid={codeInvalid} />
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
