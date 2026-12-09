import Link from "next/link";
import { brand } from "@/lib/brand";
import { SignupForm } from "./SignupForm";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-10 text-sm text-muted">
        <div>
          <p className="font-display text-2xl font-extrabold tracking-tight text-fg">{brand.name}</p>
          <p className="mt-1">{brand.motto}</p>
          <p className="mt-4 max-w-xs">
            {brand.name} is a design concept. No bottles are made or shipped, and orders placed here are test orders.
          </p>
        </div>
        <SignupForm />
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 sm:grid-cols-3">
          <Link href="/shop" className="link">Shop</Link>
          <Link href="/#stores" className="link">Stores</Link>
          <Link href="/contact" className="link">Contact &amp; grievances</Link>
          <Link href="/shipping" className="link">Shipping</Link>
          <Link href="/refunds" className="link">30-day returns</Link>
          <Link href="/privacy" className="link">Privacy</Link>
          <Link href="/terms" className="link">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
