"use client";
import { useSyncExternalStore } from "react";
import { OFFER, offerActive } from "@/lib/offer";
import { formatPrice } from "@/lib/products";

const noSubscribe = () => () => {};

/** A price with the launch offer applied, the full price struck through beside it. Same rounding as checkout. */
export function OfferPrice({ price }: { price: number }) {
  // The server renders the offer as on: reading the clock while prerendering breaks cacheComponents. The browser checks the real deadline.
  const active = useSyncExternalStore(noSubscribe, offerActive, () => true);
  if (!active) return <>{formatPrice(price)}</>;
  return (
    <>
      {formatPrice(price - Math.floor((price * OFFER.percent) / 100))}{" "}
      <s className="text-[0.9em] font-normal">
        <span className="sr-only">was </span>
        {formatPrice(price)}
      </s>
    </>
  );
}
