"use client";
import { useActionState } from "react";
import { reviewOrder } from "@/app/orders/actions";

/** A public product review, once the order is delivered. Goes live after the owner approves it. */
export function ReviewForm({ orderId, rating, body }: { orderId: string; rating?: number; body?: string }) {
  const [state, action, pending] = useActionState(reviewOrder.bind(null, orderId), {});
  return (
    <form action={action}>
      <h2 className="font-display text-2xl font-bold">{body ? "Your review" : "How do you like your SIPIQ?"}</h2>
      <fieldset className="mt-4 flex flex-row-reverse justify-end gap-1 text-3xl">
        <legend className="sr-only">Rating</legend>
        {/* Reversed so ~ can light up every star up to the hovered or chosen one. */}
        {[5, 4, 3, 2, 1].map((n) => (
          <label key={n} className="peer cursor-pointer text-border transition-colors peer-hover:text-accent hover:text-accent has-[:checked]:text-accent peer-has-[:checked]:text-accent">
            <input type="radio" name="rating" value={n} required defaultChecked={rating === n} className="sr-only" />
            <span aria-hidden>★</span>
            <span className="sr-only">{n} stars</span>
          </label>
        ))}
      </fieldset>
      <textarea name="body" required minLength={10} maxLength={600} rows={4} defaultValue={body} placeholder="What do you like, or what could be better?" className="field mt-4" />
      <div className="mt-3 flex items-center justify-between gap-4">
        <p aria-live="polite" className="text-sm">
          {state.error ? <span className="text-red-600">{state.error}</span> : state.ok && <span className="text-accent">Thanks! It appears on the site once we&apos;ve checked it.</span>}
        </p>
        <button disabled={pending} className="btn shrink-0">
          {pending ? "Sending…" : body ? "Update review" : "Post review"}
        </button>
      </div>
    </form>
  );
}
