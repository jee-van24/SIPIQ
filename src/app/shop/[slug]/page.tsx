import type { Metadata } from "next";
import Link from "next/link";
import { PageTransition } from "@/components/Page";
import { notFound } from "next/navigation";
import { ProductForm } from "./ProductForm";
import { getProduct, getProducts } from "@/lib/catalog";

export async function generateStaticParams() {
  const handles = (await getProducts()).map((p) => ({ slug: p.slug }));
  // Cache Components needs at least one path; "sipiq" keeps the build working while the store is still empty.
  return handles.length ? handles : [{ slug: "sipiq" }];
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: product.name, description: product.blurb } : {};
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  return (
    <PageTransition>
    <div className="mx-auto max-w-6xl px-6 py-16">
      <Link href="/shop" className="text-sm text-muted transition-colors hover:text-fg">
        ← All products
      </Link>
      <ProductForm product={product} />
      <section className="mt-16 max-w-3xl">
        <h2 className="text-xl font-semibold">Details</h2>
        <p className="mt-3 text-muted">{product.description}</p>
        <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
          {product.specs.map(([k, v]) => (
            <div key={k} className="grid grid-cols-3 py-3">
              <dt className="text-muted">{k}</dt>
              <dd className="col-span-2">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
    </PageTransition>
  );
}
