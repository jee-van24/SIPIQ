"use client";
import { ProductScene } from "./three";
import type { ProductModel } from "./three/ProductScene";
import { useColorway } from "@/lib/colorway";
import type { Product } from "@/lib/products";

const MODELS: Record<string, ProductModel> = { sipiq: "bottle", "smart-lid": "lid", "grip-sleeve": "sleeve", "charging-cable": "cable" };

/** Interactive 3D model of a product: drag to spin or roll it. Bottles default to the site's current colorway. */
export function ProductVisual({
  product,
  color,
  size,
  className = "",
}: {
  product: Product;
  color?: { name: string; hex: string };
  size?: string;
  className?: string;
}) {
  const cw = useColorway();
  const c = color ?? (product.kind === "bottle" ? product.colors.find((x) => x.name.toLowerCase() === cw.id) : undefined) ?? product.colors[0];
  return (
    // touch-pan-y: vertical swipes still scroll the page on phones; sideways drags spin the model.
    <div className={`relative aspect-square touch-pan-y overflow-hidden rounded-card bg-surface ${className}`}>
      {c && <ProductScene model={MODELS[product.slug] ?? "bottle"} color={c} size={size} />}
      <p className="pointer-events-none absolute right-0 bottom-3 left-0 text-center text-xs text-muted">Drag to spin</p>
    </div>
  );
}
