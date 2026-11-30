"use client";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { useCart } from "@/lib/cart";

export function Header() {
  const count = useCart().reduce((n, l) => n + l.qty, 0);
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
          {brand.name}
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/#inside">Inside</Link>
          <Link href="/#day">Your day</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/cart" data-magnetic className="rounded-full bg-fg px-4 py-2 text-bg">
            Cart ({count})
          </Link>
        </div>
      </nav>
    </header>
  );
}
