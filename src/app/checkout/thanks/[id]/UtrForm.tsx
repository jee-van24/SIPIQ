"use client";
import { useActionState } from "react";
import { submitUtr } from "../../actions";

export function UtrForm({ orderId, sent }: { orderId: string; sent: string | null }) {
  const [state, action, pending] = useActionState(submitUtr.bind(null, orderId), {});
  return (
    <form action={action} className="mt-6 text-left">
      <label className="block text-sm">
        Paid? Enter the 12-digit UPI reference (UTR) from your UPI app so we can match your payment.
        <div className="mt-2 flex gap-2">
          <input name="utr" required inputMode="numeric" pattern="\d{12}" maxLength={12} defaultValue={sent ?? ""} className="flex-1 rounded-md border border-border bg-bg px-3 py-2" />
          <button disabled={pending} className="rounded-full bg-accent px-5 py-2 font-medium text-accent-fg disabled:opacity-50">
            {pending ? "Sending…" : sent ? "Update" : "Send"}
          </button>
        </div>
      </label>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm">
        {state.error ? <span className="text-red-600">{state.error}</span> : sent && <span className="text-accent">Thanks! We&apos;ll confirm your order once we see the payment, usually within a few hours.</span>}
      </p>
    </form>
  );
}
