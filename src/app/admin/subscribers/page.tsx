import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/admin";
import { listSubscribers } from "@/lib/db";

async function Subscribers() {
  await requireAdmin();
  const subs = await listSubscribers();
  return (
    <>
      <p className="mt-2 text-sm text-muted">
        {subs.length} signed up for launch updates.{" "}
        {subs.length > 0 && (
          <a href="/admin/subscribers.csv" className="underline">
            Download CSV
          </a>
        )}{" "}
        (includes each person&apos;s unsubscribe link, which every email you send them must contain).
      </p>
      <ul className="mt-6 divide-y divide-border border-y border-border text-sm">
        {subs.map((s) => (
          <li key={s.email} className="flex justify-between py-2">
            <span>{s.email}</span>
            <span className="text-muted">{new Date(s.created_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AdminSubscribersPage() {
  return (
    <>
      <h1 className="mt-8 text-3xl font-bold tracking-tight">Subscribers</h1>
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}>
        <Subscribers />
      </Suspense>
    </>
  );
}
