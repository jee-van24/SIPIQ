"use client";
import { useActionState } from "react";
import { subscribe } from "@/app/contact/actions";

/** Launch-updates signup in the footer. */
export function SignupForm() {
  const [state, action, pending] = useActionState(subscribe, {});
  if (state.ok) return <p className="text-accent">You&apos;re on the list. Every email has an unsubscribe link.</p>;
  return (
    <form action={action} className="max-w-xs">
      <label className="block text-fg" htmlFor="signup-email">
        Launch news and offers
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="mt-2 flex gap-2">
        <input id="signup-email" name="email" type="email" required placeholder="you@email.com" autoComplete="email" className="min-w-0 flex-1 rounded-full border border-border bg-bg px-4 py-2" />
        <button disabled={pending} className="rounded-full bg-fg px-4 py-2 text-bg disabled:opacity-50">
          {pending ? "…" : "Join"}
        </button>
      </div>
      {state.error && <p className="mt-2 text-red-600">{state.error}</p>}
    </form>
  );
}
