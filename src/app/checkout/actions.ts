"use server";
import { randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { currentUser } from "@/lib/auth/server";
import { createOrder, type Order } from "@/lib/db";
import { notifyCustomer, notifyOwner } from "@/lib/notify";
import { discountFor } from "@/lib/offer";
import { CART_COOKIE, getCart } from "@/lib/shopify";

export type CheckoutState = { error?: string };

/** Delivery date `days` business days from now, as YYYY-MM-DD (India time; skips Sundays). */
function businessDaysFromNow(days: number) {
  const d = new Date(Date.now() + 5.5 * 3600_000);
  while (days > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0) days--;
  }
  return d.toISOString().slice(0, 10);
}

// Demo checkout: no payment is taken. The order is saved, marked shipped, and you (the owner) get an email and WhatsApp alert.
export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const user = await currentUser();
  if (!user) redirect("/login?next=/checkout");

  const field = (k: string) => String(form.get(k) ?? "").trim();
  const name = field("name"), email = field("email"), address = field("address"), pin = field("pin");
  const phone = field("phone").replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
  if (!name || name.length > 100) return { error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: "Please enter a valid email." };
  if (!/^[6-9]\d{9}$/.test(phone)) return { error: "Please enter a 10-digit Indian mobile number." };
  if (address.length < 5 || address.length > 300) return { error: "Please enter your delivery address." };
  if (!/^\d{6}$/.test(pin)) return { error: "Please enter a 6-digit PIN code." };

  const cart = await getCart(); // prices come from Shopify, never from the form
  if (!cart?.totalQuantity) return { error: "Your cart is empty." };
  const subtotal = Math.round(Number(cart.cost.subtotalAmount.amount));
  const discount = discountFor(subtotal);

  const order: Omit<Order, "status" | "created_at"> = {
    id: `SIPIQ-${randomInt(100000, 999999)}`,
    name,
    email,
    phone: `+91${phone}`,
    address,
    pin,
    items: cart.lines.nodes.map((l) => ({
      title: l.merchandise.product.title,
      variant: l.merchandise.title === "Default Title" ? "" : l.merchandise.title.replace(" / ", " · "),
      quantity: l.quantity,
      total: Math.round(Number(l.cost.totalAmount.amount)),
    })),
    subtotal,
    discount,
    total: subtotal - discount,
    arrives_by: businessDaysFromNow(5),
  };
  await createOrder(user.id, order);
  // Alerts go out after the response, so the customer reaches the thank-you page straight away.
  const saved = { ...order, status: "shipped", created_at: new Date().toISOString() };
  after(() => Promise.all([notifyOwner(saved), notifyCustomer(saved)]));

  (await cookies()).delete(CART_COOKIE); // the next add-to-cart starts a fresh cart
  redirect(`/checkout/thanks/${order.id}`);
}
