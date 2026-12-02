import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

// Every page and action checks requireAdmin() itself; this layout is only the navigation.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="Admin" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-border pb-4 text-sm font-medium">
        <Link href="/admin">Orders</Link>
        <Link href="/admin/products">Products &amp; stock</Link>
        <Link href="/admin/messages">Messages</Link>
        <Link href="/admin/reviews">Reviews</Link>
        <Link href="/admin/subscribers">Subscribers</Link>
      </nav>
      {children}
    </div>
  );
}
