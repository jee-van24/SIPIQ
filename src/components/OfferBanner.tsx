"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OFFER, offerEndsAt, timeLeft } from "@/lib/offer";

/** Live countdown to the real end of the launch offer. Disappears once it ends; it never restarts. */
export function OfferBanner() {
  const [now, setNow] = useState<number | null>(null); // null until mounted, so server and client HTML match
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (now !== null && now >= offerEndsAt()) return null;
  return (
    <Link href="/shop" className="block bg-fg px-4 py-2 text-center text-sm text-bg">
      <span className="font-semibold">
        {OFFER.label}: {OFFER.percent}% off everything
      </span>
      <span className="opacity-80"> · ends 31 Dec · </span>
      <span className="font-semibold tabular-nums">{now === null ? " " : `${timeLeft(offerEndsAt() - now)} left`}</span>
      <span className="ml-2 underline underline-offset-4">Shop now</span>
    </Link>
  );
}
