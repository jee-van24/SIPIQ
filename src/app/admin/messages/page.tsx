import { Suspense } from "react";
import { setMessageHandledAction } from "../actions";
import { requireAdmin } from "@/lib/auth/admin";
import { listMessages } from "@/lib/db";

const when = (d: string | Date) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

async function Messages() {
  await requireAdmin();
  const messages = await listMessages();
  if (!messages.length) return <p className="mt-6 text-muted">No messages yet.</p>;
  return (
    <ul className="mt-6 space-y-4">
      {messages.map((m) => (
        <li key={m.id} className={`rounded-xl border border-border p-4 ${m.handled ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <p>
              <strong>{m.name}</strong> · <a href={`mailto:${m.email}?subject=Re: your message to SIPIQ`} className="underline">{m.email}</a>
            </p>
            <p className="text-muted">{when(m.created_at)}</p>
          </div>
          <p className="mt-2 whitespace-pre-wrap">{m.body}</p>
          <form action={setMessageHandledAction.bind(null, m.id, !m.handled)} className="mt-3">
            <button className="text-sm underline">{m.handled ? "Mark as open" : "Mark as handled"}</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function AdminMessagesPage() {
  return (
    <>
      <h1 className="mt-8 text-3xl font-bold tracking-tight">Messages</h1>
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}>
        <Messages />
      </Suspense>
    </>
  );
}
