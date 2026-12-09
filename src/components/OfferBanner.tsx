"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OFFER, offerEndsAt } from "@/lib/offer";

const DAY = 86_400_000;

/** The launch offer with days left, and the note that this is a concept store. Disappears once the offer ends; it never restarts. */
export function OfferBanner() {
  const [now, setNow] = useState<number | null>(null); // null until mounted, so server and client HTML match
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  if (now !== null && now >= offerEndsAt()) return null;
  const days = now === null ? null : Math.ceil((offerEndsAt() - now) / DAY);
  return (
    <Link href="/shop" className="block bg-fg px-4 py-2 text-center text-sm text-bg">
      <span className="opacity-80">Design concept · </span>
      <span className="font-semibold">{OFFER.percent}% off everything</span>
      <span className="opacity-80 tabular-nums">{days === null ? "" : ` · ${days} ${days === 1 ? "day" : "days"} left`}</span>
      <span className="ml-2 hidden underline underline-offset-4 sm:inline">Shop now</span>
    </Link>
  );
}
