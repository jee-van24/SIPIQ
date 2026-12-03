"use client";
import { useActionState } from "react";
import { sendMessage } from "./actions";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, {});
  if (state.ok)
    return (
      <div className="rise card p-10 text-center">
        <p className="font-display text-5xl">📬</p>
        <p className="mt-4 font-display text-2xl font-bold">Message received</p>
        <p className="mt-2 text-muted">We&apos;ll reply by email, usually within a day.</p>
      </div>
    );
  return (
    <form action={action} className="card space-y-4 p-6 md:p-8">
      {/* Hidden from people; bots that fill it are ignored. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="block text-sm font-medium">
        Name
        <input name="name" required maxLength={100} autoComplete="name" className="field" />
      </label>
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <label className="block text-sm font-medium">
        Message <span className="font-normal text-muted">(include your order number if it&apos;s about an order)</span>
        <textarea name="body" required minLength={5} maxLength={3000} rows={6} className="field" />
      </label>
      <p aria-live="polite" className="min-h-5 text-sm text-red-600">
        {state.error}
      </p>
      <button disabled={pending} className="btn w-full">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
