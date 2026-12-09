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
  // The concept note sits outside the link, so it reads as a statement about the site rather than part of the promo.
  return (
    <p className="bg-fg px-4 py-2 text-center text-sm text-bg">
      <span className="opacity-80">Design concept · </span>
      <Link href="/shop" className="underline-offset-4 hover:underline">
        <span className="font-semibold">{OFFER.percent}% off everything</span>
        <span className="opacity-80 tabular-nums">{days === null ? "" : ` · ${days} ${days === 1 ? "day" : "days"} left`}</span>
      </Link>
    </p>
  );
}
