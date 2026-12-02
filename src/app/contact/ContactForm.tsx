"use client";
import { useActionState } from "react";
import { sendMessage } from "./actions";

const input = "mt-1 w-full rounded-md border border-border bg-bg px-3 py-2";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, {});
  if (state.ok) return <p className="mt-8 text-lg text-accent">Thanks! We&apos;ll reply by email, usually within a day.</p>;
  return (
    <form action={action} className="mt-8 space-y-4">
      {/* Hidden from people; bots that fill it are ignored. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="block text-sm">
        Name
        <input name="name" required maxLength={100} autoComplete="name" className={input} />
      </label>
      <label className="block text-sm">
        Email
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block text-sm">
        Message <span className="text-muted">(include your order number if it&apos;s about an order)</span>
        <textarea name="body" required minLength={5} maxLength={3000} rows={6} className={input} />
      </label>
      <p aria-live="polite" className="min-h-5 text-sm text-red-600">
        {state.error}
      </p>
      <button disabled={pending} className="w-full rounded-full bg-accent px-6 py-3 font-medium text-accent-fg disabled:opacity-50">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
