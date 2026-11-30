import Link from "next/link";
import { brand } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-10 text-sm text-muted">
        <p>
          © {brand.name}. {brand.tagline}
        </p>
        <div className="flex gap-6">
          <Link href="/shop">Shop</Link>
          <a href={`mailto:${brand.email}`}>Contact</a>
        </div>
      </div>
    </footer>
  );
}
