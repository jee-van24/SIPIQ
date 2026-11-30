// Placeholder catalog: names, prices and specs are stand-ins until final product data exists.
export type Product = {
  slug: string;
  name: string;
  kind: "bottle" | "accessory";
  price: number; // USD, base size
  blurb: string;
  description: string;
  colors: { name: string; hex: string }[];
  sizes?: { label: string; ml: number; extra: number }[];
  specs: [string, string][];
};

export const products: Product[] = [
  {
    slug: "hydra-one",
    name: "HYDRA One Smart Bottle",
    kind: "bottle",
    price: 89,
    blurb: "Insulated smart bottle with touchscreen hydration tracking.",
    description:
      "Double-wall vacuum insulation keeps drinks cold for 24 hours or hot for 12. A built-in level sensor tracks every sip, ignores refills, and shows your progress toward your daily goal on the touchscreen.",
    colors: [
      { name: "Midnight", hex: "#1e293b" },
      { name: "Glacier", hex: "#e2e8f0" },
      { name: "Sand", hex: "#d6c7a1" },
      { name: "Ember", hex: "#c2410c" },
    ],
    sizes: [
      { label: "500 ml", ml: 500, extra: 0 },
      { label: "750 ml", ml: 750, extra: 10 },
      { label: "1 L", ml: 1000, extra: 20 },
    ],
    specs: [
      ["Insulation", "Double-wall vacuum · 24 h cold / 12 h hot"],
      ["Material", "18/8 stainless steel, BPA-free lid"],
      ["Sensor", "Capacitive level sensor, ±10 ml"],
      ["Display", "1.1\" touchscreen on the lid"],
      ["Battery", "Up to 14 days · magnetic USB-C charging"],
      ["Water resistance", "IPX6"],
    ],
  },
  {
    slug: "smart-lid",
    name: "Spare Smart Lid",
    kind: "accessory",
    price: 39,
    blurb: "Replacement touchscreen lid with sensor.",
    description: "A spare smart lid with the touchscreen and level sensor. Fits every HYDRA One size.",
    colors: [
      { name: "Midnight", hex: "#1e293b" },
      { name: "Glacier", hex: "#e2e8f0" },
    ],
    specs: [
      ["Compatibility", "All HYDRA One sizes"],
      ["Battery", "Up to 14 days"],
    ],
  },
  {
    slug: "grip-sleeve",
    name: "Silicone Grip Sleeve",
    kind: "accessory",
    price: 15,
    blurb: "Soft-touch sleeve for grip and protection.",
    description: "A food-grade silicone sleeve that protects the bottle from dents and makes it easier to grip.",
    colors: [
      { name: "Charcoal", hex: "#374151" },
      { name: "Sage", hex: "#9caf88" },
      { name: "Coral", hex: "#f08a6c" },
    ],
    specs: [["Material", "Food-grade silicone"]],
  },
  {
    slug: "charging-cable",
    name: "Magnetic Charging Cable",
    kind: "accessory",
    price: 12,
    blurb: "Snap-on USB-C cable for the smart lid.",
    description: "A spare 1 m magnetic charging cable with a USB-C plug.",
    colors: [{ name: "Black", hex: "#111827" }],
    specs: [["Length", "1 m"], ["Connector", "USB-C"]],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const formatPrice = (usd: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(usd);
