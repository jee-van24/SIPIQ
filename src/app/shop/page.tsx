import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import { ProductVisual } from "@/components/ProductVisual";
import { formatPrice } from "@/lib/products";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop the smart insulated bottle and accessories.",
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <Page eyebrow="The collection" title="Shop" intro="The bottle, and everything that makes it yours." width="max-w-6xl">
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p, n) => (
          // The 3D model sits outside the link so dragging it never opens the product by accident.
          <article key={p.slug} className="rise space-y-3" style={{ "--i": n + 2 } as React.CSSProperties}>
            <ProductVisual product={p} />
            <Link href={`/shop/${p.slug}`} className="group block">
              <h2 className="font-semibold group-hover:underline">{p.name}</h2>
              <p className="text-sm text-muted">{p.blurb}</p>
              <p className="mt-1 font-medium">
                {p.sizes ? "From " : ""}
                {formatPrice(p.price)}
              </p>
              <span className="mt-3 inline-block rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors group-hover:bg-fg group-hover:text-bg">View</span>
            </Link>
          </article>
        ))}
      </div>
    </Page>
  );
}
