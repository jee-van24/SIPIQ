// The cart is a cookie of [variantId, quantity] pairs. Prices and stock are always re-read from the database.
// No imports, so `node --test` can load it directly.

export type CartEntry = [variantId: string, quantity: number];
export const CART_COOKIE = "cart";
export const MAX_QTY = 10;
const MAX_LINES = 20;

export const isVariantId = (id: unknown): id is string => typeof id === "string" && /^[\w-]{1,60}$/.test(id);
export const isQty = (n: unknown, min: number): n is number => Number.isInteger(n) && (n as number) >= min && (n as number) <= MAX_QTY;

/** Whatever the cookie holds, returns only well-formed, de-duplicated entries. */
export function parseCart(raw: string | undefined): CartEntry[] {
  let value: unknown;
  try {
    value = JSON.parse(raw ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value
    .filter((e): e is CartEntry => Array.isArray(e) && isVariantId(e[0]) && isQty(e[1], 1) && !seen.has(e[0]) && !!seen.add(e[0]))
    .slice(0, MAX_LINES);
}

/** Sets a line's quantity; 0 removes it. */
export const withQty = (cart: CartEntry[], id: string, qty: number): CartEntry[] =>
  qty > 0 ? (cart.some(([v]) => v === id) ? cart.map(([v, q]): CartEntry => [v, v === id ? qty : q]) : [...cart, [id, qty] as CartEntry].slice(0, MAX_LINES)) : cart.filter(([v]) => v !== id);

/** Adds to a line, capped at MAX_QTY. */
export const withAdded = (cart: CartEntry[], id: string, qty: number) =>
  withQty(cart, id, Math.min(MAX_QTY, (cart.find(([v]) => v === id)?.[1] ?? 0) + qty));
