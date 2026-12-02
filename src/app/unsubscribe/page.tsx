import type { Metadata } from "next";
import { Suspense } from "react";
import { removeSubscriber } from "@/lib/db";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

async function Result({ searchParams }: { searchParams: PageProps<"/unsubscribe">["searchParams"] }) {
  const t = (await searchParams).t;
  const email = typeof t === "string" && /^[\w-]{10,60}$/.test(t) ? await removeSubscriber(t) : null;
  return <p className="mt-6 text-lg">{email ? `${email} won't get any more launch emails.` : "You're already unsubscribed."}</p>;
}

export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return (
    <div className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Unsubscribe</h1>
      <Suspense fallback={<p className="mt-6 text-muted">One moment…</p>}>
        <Result searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
