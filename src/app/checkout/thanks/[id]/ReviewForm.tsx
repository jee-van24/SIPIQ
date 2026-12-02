"use client";
import { useActionState } from "react";
import { reviewOrder } from "@/app/orders/actions";

export function ReviewForm({ orderId, rating, body }: { orderId: string; rating?: number; body?: string }) {
  const [state, action, pending] = useActionState(reviewOrder.bind(null, orderId), {});
  return (
    <form action={action} className="mx-auto mt-10 max-w-md text-left">
      <h2 className="text-center text-2xl font-semibold">{body ? "Your review" : "How do you like it?"}</h2>
      <fieldset className="mt-4 flex justify-center gap-3">
        <legend className="sr-only">Rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="flex flex-col items-center text-sm">
            <input type="radio" name="rating" value={n} required defaultChecked={rating === n} />
            {n}★
          </label>
        ))}
      </fieldset>
      <textarea name="body" required minLength={10} maxLength={600} rows={4} defaultValue={body} placeholder="What do you like, or what could be better?" className="mt-4 w-full rounded-md border border-border bg-bg px-3 py-2" />
      <button disabled={pending} className="mt-2 w-full rounded-full bg-accent px-6 py-3 font-medium text-accent-fg disabled:opacity-50">
        {pending ? "Sending…" : body ? "Update review" : "Post review"}
      </button>
      <p aria-live="polite" className="mt-2 min-h-5 text-center text-sm">
        {state.error ? <span className="text-red-600">{state.error}</span> : state.ok && <span className="text-accent">Thanks! It appears on the site once we&apos;ve checked it.</span>}
      </p>
    </form>
  );
}
