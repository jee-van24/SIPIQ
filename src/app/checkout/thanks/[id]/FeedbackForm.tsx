"use client";
import { useActionState } from "react";
import { sendFeedback } from "../../actions";

const faces = [
  [1, "😞", "Bad"],
  [2, "🙁", "Not great"],
  [3, "😐", "Okay"],
  [4, "🙂", "Good"],
  [5, "😍", "Loved it"],
] as const;

/** One tap to rate the shopping experience, plus an optional note. */
export function FeedbackForm({ orderId, rating, body }: { orderId: string; rating?: number; body?: string }) {
  const [state, action, pending] = useActionState(sendFeedback.bind(null, orderId), {});
  if (state.ok)
    return (
      <div className="rise py-6 text-center">
        <p className="font-display text-5xl">💚</p>
        <p className="mt-3 font-display text-2xl font-bold">Thanks for telling us!</p>
        <p className="mt-1 text-muted">Every note gets read by the team.</p>
      </div>
    );
  return (
    <form action={action}>
      <h2 className="font-display text-2xl font-bold">How was shopping with us?</h2>
      <p className="mt-1 text-sm text-muted">Takes five seconds, and helps us make the next order smoother.</p>
      <fieldset className="mt-5 grid grid-cols-5 gap-2">
        <legend className="sr-only">Your rating</legend>
        {faces.map(([n, face, label]) => (
          <label
            key={n}
            className="group flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-transparent py-3 transition-all hover:-translate-y-1 hover:border-border has-[:checked]:border-accent has-[:checked]:bg-accent/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
          >
            <input type="radio" name="rating" value={n} required defaultChecked={rating === n} className="sr-only" />
            <span className="text-3xl transition-transform group-hover:scale-125 group-has-[:checked]:scale-125 md:text-4xl">{face}</span>
            <span className="text-xs text-muted">{label}</span>
          </label>
        ))}
      </fieldset>
      <textarea name="body" maxLength={600} rows={3} defaultValue={body} placeholder="Anything we could do better? (optional)" className="field mt-4" />
      <div className="mt-3 flex items-center justify-between gap-4">
        <p aria-live="polite" className="text-sm text-red-600">
          {state.error}
        </p>
        <button disabled={pending} className="btn shrink-0">
          {pending ? "Sending…" : "Send feedback"}
        </button>
      </div>
    </form>
  );
}
