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
          <Link key={p.slug} href={`/shop/${p.slug}`} className="group space-y-3">
            <ProductVisual product={p} className="transition group-hover:opacity-80" />
            <div>
              <h2 className="font-semibold">{p.name}</h2>
              <p className="text-sm text-muted">{p.blurb}</p>
              <p className="mt-1 font-medium">
                {p.sizes ? "From " : ""}
                {formatPrice(p.price)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
