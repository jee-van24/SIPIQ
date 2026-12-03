import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

// Every page and action checks requireAdmin() itself; this layout is only the navigation.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="page-wash">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <p className="text-sm font-semibold tracking-[0.2em] text-accent uppercase">Admin</p>
        <nav aria-label="Admin" className="mt-4 flex flex-wrap gap-2 text-sm font-medium">
          {[
            ["/admin", "Orders"],
            ["/admin/products", "Products & stock"],
            ["/admin/messages", "Messages"],
            ["/admin/reviews", "Reviews & feedback"],
            ["/admin/subscribers", "Subscribers"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full border border-border bg-bg/60 px-4 py-2 transition-colors hover:bg-fg hover:text-bg">
              {label}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </div>
  );
}
