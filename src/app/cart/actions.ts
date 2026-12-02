"use server";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { CART_COOKIE, isQty, isVariantId, parseCart, withAdded, withQty, type CartEntry } from "@/lib/cart";
import { sql } from "@/lib/db";

// The browser only ever sends variant ids and quantities. Prices, stock and totals all come from the database.

async function saveCart(cart: CartEntry[]) {
  (await cookies()).set(CART_COOKIE, JSON.stringify(cart), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
  refresh(); // header count and cart page update in the same round trip
}
const readCart = async () => parseCart((await cookies()).get(CART_COOKIE)?.value);

export async function addToCart(variantId: string, quantity: number): Promise<{ error?: string }> {
  if (!isVariantId(variantId) || !isQty(quantity, 1)) return { error: "Something went wrong. Please refresh and try again." };
  const [v] = (await sql`
    SELECT v.stock FROM variants v JOIN products p ON p.handle = v.product
    WHERE v.id = ${variantId} AND v.active AND p.active`) as { stock: number }[];
  if (!v) return { error: "This item is no longer available." };
  const cart = await readCart();
  const inCart = cart.find(([id]) => id === variantId)?.[1] ?? 0;
  if (inCart + quantity > v.stock) return { error: v.stock - inCart > 0 ? `Only ${v.stock - inCart} more left in stock.` : "Sold out." };
  await saveCart(withAdded(cart, variantId, quantity));
  return {};
}

/** Bound in the cart page's forms: setLineQty.bind(null, variantId, qty). 0 removes the line. */
export async function setLineQty(variantId: string, quantity: number): Promise<void> {
  if (!isVariantId(variantId) || !isQty(quantity, 0)) return;
  await saveCart(withQty(await readCart(), variantId, quantity));
}
