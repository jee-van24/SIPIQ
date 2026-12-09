"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OfferPrice } from "./OfferPrice";

/** Phones only: a Buy button in thumb reach through the long scroll tour, from below the hero until the final CTA shows. */
export function MobileBuyBar({ price }: { price: number }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const cta = document.getElementById("cta")?.getBoundingClientRect().top ?? Infinity;
      setShown(window.scrollY > window.innerHeight * 0.9 && cta > window.innerHeight);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <div
      inert={!shown}
      className={`fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 transition-[translate,opacity] duration-300 ease-out md:hidden ${shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
    >
      <Link href="/shop/sipiq" className="btn w-full py-4 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]">
        Buy SIPIQ, <OfferPrice price={price} />
      </Link>
    </div>
  );
}
