// Shopify is the source of truth for names, prices, variants and stock (see lib/shopify.ts).
// This file keeps only what the site needs on top: swatch colours, specs, the blurb and the bottle sizes for 3D.
// No imports, so `node --test` can load it directly.

export type Variant = { id: string; color: string; size?: string; price: number; available: boolean };
export type Product = {
  slug: string;
  name: string;
  kind: "bottle" | "accessory";
  price: number; // INR, cheapest variant
  blurb: string;
  description: string;
  colors: { name: string; hex: string }[];
  sizes?: { label: string; ml: number; price: number }[];
  specs: [string, string][];
  variants: Variant[];
  available: boolean;
};

type SiteData = Pick<Product, "kind" | "blurb" | "specs"> & { hex: Record<string, string> };

// Keyed by Shopify handle, in shop order. Bottle colour names must match the colorway ids (lib/colorways.ts).
const SITE: Record<string, SiteData> = {
  sipiq: {
    kind: "bottle",
    blurb: "Insulated smart bottle with touchscreen hydration tracking.",
    hex: { Glacier: "#2fb59c", Lilac: "#a98ee6", Blush: "#f2a3b8", Sage: "#8dbe67" },
    specs: [
      ["Insulation", "Double-wall vacuum, 24 h cold or 12 h hot"],
      ["Material", "18/8 stainless steel, BPA-free lid"],
      ["Sensor", "Capacitive level sensor, ±10 ml"],
      ["Display", "1.1\" touchscreen on the lid"],
      ["Battery", "Up to 14 days, magnetic USB-C charging"],
      ["Water resistance", "IPX6"],
    ],
  },
  "smart-lid": {
    kind: "accessory",
    blurb: "Replacement touchscreen lid with sensor.",
    hex: { Midnight: "#1e293b", Glacier: "#e2e8f0" },
    specs: [
      ["Compatibility", "All SIPIQ sizes"],
      ["Battery", "Up to 14 days"],
    ],
  },
  "grip-sleeve": {
    kind: "accessory",
    blurb: "Soft-touch sleeve for grip and protection.",
    hex: { Charcoal: "#374151", Sage: "#9caf88", Coral: "#f08a6c" },
    specs: [["Material", "Food-grade silicone"]],
  },
  "charging-cable": {
    kind: "accessory",
    blurb: "Snap-on USB-C cable for the smart lid.",
    hex: { Black: "#111827" },
    specs: [
      ["Length", "1 m"],
      ["Connector", "USB-C"],
    ],
  },
};
export const SHOP_ORDER = Object.keys(SITE);

/** Bottle sizes for the 3D scenes, which need no prices. */
export const bottleSizes = [
  { label: "500 ml", ml: 500 },
  { label: "750 ml", ml: 750 },
  { label: "1 L", ml: 1000 },
] as const;

/** The fields lib/shopify.ts asks the Storefront API for. */
export type ShopifyProduct = {
  handle: string;
  title: string;
  description: string;
  availableForSale: boolean;
  variants: {
    nodes: { id: string; availableForSale: boolean; price: { amount: string }; selectedOptions: { name: string; value: string }[] }[];
  };
};

const option = (opts: { name: string; value: string }[], name: string) => opts.find((o) => o.name.toLowerCase() === name)?.value;
const unique = <T,>(xs: T[]) => [...new Set(xs)];

/** Shopify product + site data → the Product the pages render. Colours and sizes keep Shopify's variant order. */
export function toProduct(n: ShopifyProduct): Product {
  const site = SITE[n.handle] ?? { kind: "accessory", blurb: n.description, specs: [], hex: {} };
  const variants: Variant[] = n.variants.nodes.map((v) => ({
    id: v.id,
    color: option(v.selectedOptions, "color") ?? "Default",
    size: option(v.selectedOptions, "size"),
    price: Number(v.price.amount),
    available: v.availableForSale,
  }));
  const cheapest = (vs: Variant[]) => Math.min(...vs.map((v) => v.price));
  const sizeLabels = unique(variants.flatMap((v) => (v.size ? [v.size] : [])));
  return {
    slug: n.handle,
    name: n.title,
    kind: site.kind,
    price: cheapest(variants),
    blurb: site.blurb,
    description: n.description,
    colors: unique(variants.map((v) => v.color)).map((name) => ({ name, hex: site.hex[name] ?? "#9ca3af" })),
    sizes: sizeLabels.length
      ? sizeLabels.map((label) => ({
          label,
          ml: bottleSizes.find((s) => s.label === label)?.ml ?? 0,
          price: cheapest(variants.filter((v) => v.size === label)),
        }))
      : undefined,
    specs: site.specs,
    variants,
    available: n.availableForSale,
  };
}

export const findVariant = (p: Product, color: string, size?: string) =>
  p.variants.find((v) => v.color === color && (size === undefined || v.size === size));

/** Known products first in shop order, then anything else added in Shopify. */
export const byShopOrder = (a: Product, b: Product) =>
  (SHOP_ORDER.indexOf(a.slug) + 1 || 99) - (SHOP_ORDER.indexOf(b.slug) + 1 || 99);

export const formatPrice = (inr: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(inr);
