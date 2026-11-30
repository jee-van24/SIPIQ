"use client";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { useCart } from "@/lib/cart";

export function Header() {
  const count = useCart().reduce((n, l) => n + l.qty, 0);
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/90 backdrop-blur">
      <nav className="flex items-center justify-between px-6 py-4 md:px-12">
        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
          {brand.name}
        </Link>
        {/* Phones keep just Shop and Cart so the bar never wraps. */}
        <div className="flex items-center gap-4 text-sm whitespace-nowrap sm:gap-6">
          <Link href="/#inside" className="hidden sm:inline">
            Inside
          </Link>
          <Link href="/#day" className="hidden sm:inline">
            Your day
          </Link>
          <Link href="/shop">Shop</Link>
          <Link href="/cart" className="rounded-full bg-fg px-4 py-2 text-bg">
            Cart ({count})
          </Link>
        </div>
      </nav>
    </header>
  );
}
