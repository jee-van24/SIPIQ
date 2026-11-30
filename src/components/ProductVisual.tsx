import { BottleSvg } from "./BottleSvg";
import type { Product } from "@/lib/products";

// Placeholder visuals until product photography exists.
export function ProductVisual({ product, color, className = "" }: { product: Product; color?: string; className?: string }) {
  const hex = color ?? product.colors[0].hex;
  return (
    <div className={`flex aspect-square items-center justify-center rounded-card bg-surface ${className}`}>
      {product.kind === "bottle" ? (
        <BottleSvg level={0.6} color={hex} className="h-3/4" />
      ) : (
        <div className="h-1/2 w-1/2 rounded-card" style={{ background: hex }} aria-hidden />
      )}
    </div>
  );
}
