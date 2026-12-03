import { Suspense } from "react";
import { setReviewApprovedAction } from "../actions";
import { requireAdmin } from "@/lib/auth/admin";
import { listFeedback, listReviews } from "@/lib/db";

async function Reviews() {
  await requireAdmin();
  const reviews = await listReviews(false);
  if (!reviews.length) return <p className="mt-6 text-muted">No reviews yet. Customers can review an order once it&apos;s delivered.</p>;
  return (
    <ul className="mt-6 space-y-4">
      {reviews.map((r) => (
        <li key={r.order_id} className="rounded-xl border border-border p-4">
          <p className="text-sm">
            <strong>{r.name}</strong> · {"★".repeat(r.rating)}
            {"☆".repeat(5 - r.rating)} · {r.order_id} · {r.approved ? <span className="text-accent">On the site</span> : <span className="text-red-600">Waiting for approval</span>}
          </p>
          <p className="mt-2 whitespace-pre-wrap">{r.body}</p>
          <form action={setReviewApprovedAction.bind(null, r.order_id, !r.approved)} className="mt-3">
            <button className="text-sm underline">{r.approved ? "Hide from site" : "Approve and show on site"}</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

async function Feedback() {
  await requireAdmin();
  const rows = await listFeedback();
  if (!rows.length) return <p className="mt-6 text-muted">No feedback yet. Customers are asked on the thank-you page after ordering.</p>;
  const avg = rows.reduce((s, r) => s + r.rating, 0) / rows.length;
  return (
    <>
      <p className="mt-2 text-muted">
        Average {avg.toFixed(1)} / 5 from {rows.length} {rows.length === 1 ? "order" : "orders"}. Private: never shown on the site.
      </p>
      <ul className="mt-6 space-y-3">
        {rows.map((r) => (
          <li key={r.order_id} className="card p-4">
            <p className="text-sm">
              <strong>{r.name}</strong> · <span className="text-accent">{stars(r.rating)}</span> · {r.order_id}
            </p>
            {r.body && <p className="mt-2 whitespace-pre-wrap">{r.body}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AdminReviewsPage() {
  return (
    <>
      <h1 className="mt-8 text-3xl font-bold tracking-tight">Reviews</h1>
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}>
        <Reviews />
      </Suspense>
      <h2 className="mt-14 text-3xl font-bold tracking-tight">Checkout feedback</h2>
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}>
        <Feedback />
      </Suspense>
    </>
  );
}
