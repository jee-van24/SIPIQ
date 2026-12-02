"use server";
import { randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CART_COOKIE, getCart } from "@/lib/shopify";

export type CheckoutState = { error?: string };

// Demo checkout: validates the details, then ends the cart. No payment is taken, nothing is stored or shipped.
export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const field = (k: string) => String(form.get(k) ?? "").trim();
  const name = field("name"), email = field("email"), address = field("address"), pin = field("pin");
  if (!name || name.length > 100) return { error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: "Please enter a valid email." };
  if (address.length < 5 || address.length > 300) return { error: "Please enter your delivery address." };
  if (!/^\d{6}$/.test(pin)) return { error: "Please enter a 6-digit PIN code." };

  const cart = await getCart();
  if (!cart?.totalQuantity) return { error: "Your cart is empty." };

  (await cookies()).delete(CART_COOKIE); // the next add-to-cart starts a fresh cart
  redirect(`/checkout/thanks?order=SIPIQ-${randomInt(100000, 999999)}`);
}
