import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cookies } from "next/headers";
import { CART_COOKIE, MAX_QTY, parseCart } from "./cart";
import { sql } from "./db";
import { byShopOrder, toProduct, variantLabel, type Product, type ProductRow } from "./products";

// The catalog is cached and tagged "products"; checkout and admin edits expire it. Carts are never cached.

const PRODUCTS = (handle: string | null) => sql`
  SELECT p.handle, p.title, p.description,
         json_agg(json_build_object('id', v.id, 'color', v.color, 'size', v.size, 'price', v.price, 'stock', v.stock) ORDER BY v.sort) AS variants
  FROM products p JOIN variants v ON v.product = p.handle AND v.active
  WHERE p.active AND (${handle}::text IS NULL OR p.handle = ${handle})
  GROUP BY p.handle ORDER BY p.sort`;

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return ((await PRODUCTS(null)) as ProductRow[]).map(toProduct).sort(byShopOrder);
}

export async function getProduct(handle: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const [row] = (await PRODUCTS(handle)) as ProductRow[];
  return row ? toProduct(row) : null;
}

export type CartLine = { id: string; handle: string; title: string; variant: string; price: number; quantity: number; stock: number; total: number };
export type Cart = { lines: CartLine[]; count: number; subtotal: number };

/** The visitor's cart with live prices and stock. Lines for removed or inactive variants silently drop out. */
export async function getCart(): Promise<Cart> {
  const entries = parseCart((await cookies()).get(CART_COOKIE)?.value);
  if (!entries.length) return { lines: [], count: 0, subtotal: 0 };
  const rows = (await sql`
    SELECT v.id, v.color, v.size, v.price, v.stock, p.handle, p.title
    FROM variants v JOIN products p ON p.handle = v.product
    WHERE v.id = ANY(${entries.map(([id]) => id)}) AND v.active AND p.active`) as {
    id: string; color: string; size: string | null; price: number; stock: number; handle: string; title: string;
  }[];
  const lines = entries.flatMap(([id, q]) => {
    const r = rows.find((r) => r.id === id);
    if (!r) return [];
    const quantity = Math.min(q, MAX_QTY);
    const variant = r.color === "Default" ? (r.size ?? "") : variantLabel(r.color, r.size);
    return [{ id, handle: r.handle, title: r.title, variant, price: r.price, quantity, stock: r.stock, total: r.price * quantity }];
  });
  return { lines, count: lines.reduce((n, l) => n + l.quantity, 0), subtotal: lines.reduce((n, l) => n + l.total, 0) };
}
