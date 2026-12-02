"use server";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { CART_COOKIE, cartApi, getCart } from "@/lib/shopify";

// The browser only ever sends ids and quantities. Prices, stock and totals all come from Shopify.
const isVariant = (id: unknown): id is string => typeof id === "string" && /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id);
const isLine = (id: unknown): id is string => typeof id === "string" && id.startsWith("gid://shopify/CartLine/") && id.length < 300;
const isQty = (n: unknown, min: number): n is number => Number.isInteger(n) && (n as number) >= min && (n as number) <= 10;

type Result = { error?: string };
const failed = (r: { userErrors: { message: string }[] }): Result => (r.userErrors.length ? { error: r.userErrors[0].message } : {});

export async function addToCart(variantId: string, quantity: number): Promise<Result> {
  if (!isVariant(variantId) || !isQty(quantity, 1)) return { error: "Something went wrong. Please refresh and try again." };
  const lines = [{ merchandiseId: variantId, quantity }];
  const existing = await getCart(); // null if there's none, or it was checked out or expired
  const res = existing ? await cartApi.add(existing.id, lines) : await cartApi.create(lines);
  if (res.cart && !existing) {
    (await cookies()).set(CART_COOKIE, res.cart.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
  }
  refresh(); // header count and cart page update in the same round trip
  return failed(res);
}

/** Bound in the cart page's forms: setLineQty.bind(null, lineId, qty). 0 removes the line. */
export async function setLineQty(lineId: string, quantity: number): Promise<void> {
  const cart = await getCart();
  if (!cart || !isLine(lineId) || !isQty(quantity, 0)) return;
  await (quantity === 0 ? cartApi.remove(cart.id, [lineId]) : cartApi.update(cart.id, [{ id: lineId, quantity }]));
  refresh();
}
