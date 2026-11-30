import Link from "next/link";
import { brand } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-10 text-sm text-muted">
        <div>
          <p className="font-display text-2xl font-extrabold tracking-tight text-fg">{brand.name}</p>
          <p className="mt-1">{brand.motto}</p>
        </div>
        <div className="flex gap-6">
          <Link href="/shop">Shop</Link>
          <a href={`mailto:${brand.email}`}>Contact</a>
        </div>
      </div>
    </footer>
  );
}
