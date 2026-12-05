"use server";
import { randomInt } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { currentUser } from "@/lib/auth/server";
import { CART_COOKIE } from "@/lib/cart";
import { getCart } from "@/lib/catalog";
import { createOrder, lowStock, saveFeedback, setUpiRef, type Order } from "@/lib/db";
import { expireUnpaid, startDeliveryTimer } from "@/lib/expire";
import { alertOwner, notifyOrderPlaced, SITE_URL } from "@/lib/notify";
import { discountFor, normalizeCode } from "@/lib/offer";
import { isUtr, type Payment } from "@/lib/orders";
import { formatPrice, variantLabel } from "@/lib/products";

export type CheckoutState = { error?: string };

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const user = await currentUser();
  if (!user) redirect("/login?next=/checkout");

  const field = (k: string) => String(form.get(k) ?? "").trim();
  const name = field("name"), email = field("email"), address = field("address"), pin = field("pin");
  const phone = field("phone").replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
  const payment = field("payment") as Payment;
  if (!name || name.length > 100) return { error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: "Please enter a valid email." };
  if (!/^[6-9]\d{9}$/.test(phone)) return { error: "Please enter a 10-digit Indian mobile number." };
  if (address.length < 5 || address.length > 300) return { error: "Please enter your delivery address." };
  if (!/^\d{6}$/.test(pin)) return { error: "Please enter a 6-digit PIN code." };
  if (payment !== "upi" && payment !== "cod") return { error: "Please choose how you'll pay." };
  if (payment === "upi" && !process.env.UPI_ID) return { error: "UPI payments are unavailable right now. Please choose cash on delivery." };

  // Abandoned UPI orders hand their stock back first, so it's free for this order.
  if ((await expireUnpaid()).length) updateTag("products");
  const cart = await getCart(); // prices and stock come from the database, never from the form
  if (!cart.count) return { error: "Your cart is empty." };
  const short = cart.lines.find((l) => l.quantity > l.stock);
  if (short) return { error: short.stock ? `Only ${short.stock} × ${short.title} left. Please update your cart.` : `${short.title} just sold out. Please remove it from your cart.` };
  const rawCode = field("code");
  const code = normalizeCode(rawCode);
  if (rawCode && !code) return { error: "That discount code isn't valid. Remove it to continue." };
  const discount = discountFor(cart.subtotal, Date.now(), code);

  let order: Order;
  try {
    order = await createOrder(user.id, {
      id: `SIPIQ-${randomInt(100000, 999999)}`,
      name,
      email,
      phone: `+91${phone}`,
      address,
      pin,
      items: cart.lines.map((l) => ({ id: l.id, title: l.title, variant: l.variant, quantity: l.quantity, total: l.total })),
      subtotal: cart.subtotal,
      discount,
      total: cart.subtotal - discount,
      payment,
    });
  } catch (e) {
    // Check violation: someone bought the last one between loading the cart and placing the order.
    if ((e as { code?: string }).code === "23514") return { error: "Something in your cart just sold out. Please check your cart and try again." };
    throw e;
  }

  updateTag("products"); // stock changed
  // Alerts go out after the response, so the customer reaches the thank-you page straight away.
  after(async () => {
    await notifyOrderPlaced(order);
    if (order.status === "confirmed") await startDeliveryTimer(); // cash on delivery: the dispatch clock starts now
    const low = await lowStock(cart.lines.map((l) => l.id));
    if (low.length)
      await alertOwner("⚠️ Low stock", `${low.map((v) => `${v.title} (${variantLabel(v.color, v.size)}): ${v.stock} left`).join("\n")}\n\n${SITE_URL}/admin/products`);
  });

  (await cookies()).delete(CART_COOKIE);
  redirect(order.payment === "upi" ? `/checkout/pay/${order.id}` : `/checkout/thanks/${order.id}`);
}

/** The customer tells us their UPI reference so we can match the payment. */
export async function submitUtr(orderId: string, _prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=/checkout/pay/${orderId}`);
  const utr = String(form.get("utr") ?? "").replace(/\s/g, "");
  if (!isUtr(utr)) return { error: "The UPI reference is the 12-digit number in your UPI app's payment details." };
  const order = await setUpiRef(user.id, orderId, utr);
  if (!order) return { error: "This order isn't waiting for payment any more." };
  after(() => alertOwner(`💸 Payment reported for ${order.id} · ${formatPrice(order.total)}`, `UPI ref ${utr}. Check your bank app, then confirm:\n${SITE_URL}/admin/orders/${order.id}`));
  redirect(`/checkout/thanks/${order.id}`);
}

/** The payment timer ran out in the browser: cancel whatever has expired (the database decides, not the client clock). */
export async function expirePayment() {
  if ((await expireUnpaid()).length) updateTag("products");
  refresh();
}

export type FeedbackState = { error?: string; ok?: boolean };

/** How was checkout? One rating per order, with an optional comment. */
export async function sendFeedback(orderId: string, _prev: FeedbackState, form: FormData): Promise<FeedbackState> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=/checkout/thanks/${orderId}`);
  const rating = Number(form.get("rating"));
  const body = String(form.get("body") ?? "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Tap a face to rate your experience." };
  if (body.length > 600) return { error: "Please keep it under 600 characters." };
  if (!(await saveFeedback(user.id, orderId, rating, body))) return { error: "We couldn't find that order." };
  after(() => alertOwner(`💬 Checkout feedback ${"★".repeat(rating)}${"☆".repeat(5 - rating)} · ${orderId}`, body || "(no comment)"));
  return { ok: true };
}
