"use client";
import { useActionState } from "react";
import { submitUtr } from "../../actions";

/** Sending the 12-digit UPI reference keeps the order; it then moves to the thank-you page. */
export function UtrForm({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState(submitUtr.bind(null, orderId), {});
  return (
    <form action={action}>
      <label htmlFor="utr" className="text-sm font-medium">
        UPI reference (UTR)
      </label>
      <p className="text-sm text-muted">The 12-digit number in your UPI app&apos;s payment details.</p>
      <div className="mt-2 flex gap-2">
        <input
          id="utr"
          name="utr"
          required
          inputMode="numeric"
          pattern="\d{12}"
          maxLength={12}
          autoComplete="off"
          placeholder="123456789012"
          className="field mt-0 flex-1 font-mono tracking-[0.2em]"
        />
        <button disabled={pending} className="btn">
          {pending ? "Checking…" : "I've paid"}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-red-600">
        {state.error}
      </p>
    </form>
  );
}
