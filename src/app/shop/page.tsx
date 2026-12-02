import type { Metadata } from "next";
import Link from "next/link";
import { ProductVisual } from "@/components/ProductVisual";
import { formatPrice } from "@/lib/products";
import { getProducts } from "@/lib/shopify";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop the smart insulated bottle and accessories.",
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Shop</h1>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          // The 3D model sits outside the link so dragging it never opens the product by accident.
          <article key={p.slug} className="space-y-3">
            <ProductVisual product={p} />
            <Link href={`/shop/${p.slug}`} className="group block">
              <h2 className="font-semibold group-hover:underline">{p.name}</h2>
              <p className="text-sm text-muted">{p.blurb}</p>
              <p className="mt-1 font-medium">
                {p.sizes ? "From " : ""}
                {formatPrice(p.price)}
              </p>
              <span className="mt-3 inline-block rounded-full border border-border px-4 py-2 text-sm font-medium group-hover:bg-fg group-hover:text-bg">View</span>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
