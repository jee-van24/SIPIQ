import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Order placed" };

async function OrderNumber({ searchParams }: { searchParams: PageProps<"/checkout/thanks">["searchParams"] }) {
  const order = (await searchParams).order;
  return <>{typeof order === "string" && /^SIPIQ-\d{6}$/.test(order) ? order : "your order"}</>;
}

export default function ThanksPage({ searchParams }: PageProps<"/checkout/thanks">) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-display text-5xl font-bold tracking-tight">Thank you!</h1>
      <p className="mt-6 text-lg">
        We&apos;ve received{" "}
        <strong>
          <Suspense fallback="your order">
            <OrderNumber searchParams={searchParams} />
          </Suspense>
        </strong>
        .
      </p>
      <p className="mt-3 text-muted">This is a demo store, so no payment was taken and nothing will be shipped.</p>
      <Link href="/" className="mt-10 inline-block rounded-full bg-accent px-7 py-4 font-medium text-accent-fg">
        Back to SIPIQ
      </Link>
    </div>
  );
}
