import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { brand } from "./brand";
import type { Order } from "./db";
import { createHmac } from "node:crypto";
import { whatsappLink } from "./orders";
import { formatPrice } from "./products";

// Free channels only: Gmail SMTP (500 emails/day) for email, a Telegram bot for owner alerts.
// Each channel switches on when its env vars are set, and a failure is only logged: it never affects an order.

export const SITE_URL = process.env.SITE_URL ?? "https://sipiq.vercel.app";

let mailer: Transporter | undefined;
async function email(to: string, subject: string, text: string) {
  const { GMAIL_USER: user, GMAIL_APP_PASSWORD: pass } = process.env;
  if (!user || !pass) return console.warn(`[notify] email off (no GMAIL_USER/GMAIL_APP_PASSWORD): ${subject}`);
  mailer ??= nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  await mailer.sendMail({ from: `${brand.name} <${user}>`, to, subject, text });
}

export async function telegram(text: string, chat_id = process.env.TELEGRAM_CHAT_ID) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !chat_id) return console.warn("[notify] Telegram off (no TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID)");
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id, text: text.slice(0, 4000), link_preview_options: { is_disabled: true } }),
  });
  if (!res.ok) throw new Error(`Telegram ${res.status}: ${await res.text()}`);
}

async function settle(jobs: Promise<unknown>[]) {
  for (const r of await Promise.allSettled(jobs)) if (r.status === "rejected") console.error("[notify]", r.reason);
}

/** Telegram + email copy to the owner. */
export function alertOwner(subject: string, body: string) {
  const owner = process.env.OWNER_EMAIL;
  return settle([telegram(`${subject}\n\n${body}`), ...(owner ? [email(owner, subject, body)] : [])]);
}

const items = (o: Order) =>
  [
    ...o.items.map((i) => `${i.quantity} × ${i.title}${i.variant ? ` (${i.variant})` : ""}`),
    `Total: ${formatPrice(o.total)}${o.discount ? ` (after ${formatPrice(o.discount)} off)` : ""}`,
  ].join("\n");
const longDate = (d: string | Date) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });

/** One short line per status: used for emails' first line and the admin's prefilled WhatsApp messages. */
export function statusLine(o: Order) {
  switch (o.status) {
    case "awaiting_payment":
      return `We've received your ${brand.name} order ${o.id}. Please pay ${formatPrice(o.total)} by UPI here: ${SITE_URL}/checkout/pay/${o.id}`;
    case "confirmed":
      return o.payment === "cod"
        ? `Your ${brand.name} order ${o.id} is confirmed. Please keep ${formatPrice(o.total)} ready to pay on delivery.`
        : `We've received your payment of ${formatPrice(o.total)}. Your ${brand.name} order ${o.id} is confirmed.`;
    case "packed":
      return `Your ${brand.name} order ${o.id} is packed and will ship soon.`;
    case "shipped":
      if (!o.courier) return `Good news: your ${brand.name} order ${o.id} has been dispatched and is on its way to you.`;
      return `Your ${brand.name} order ${o.id} has shipped${o.courier ? ` with ${o.courier}` : ""}${o.arrives_by ? ` and should arrive by ${longDate(o.arrives_by)}` : ""}.${o.tracking_url ? ` Track it: ${o.tracking_url}` : ""}`;
    case "delivered":
      return `Your ${brand.name} order ${o.id} has been delivered. Thank you for choosing ${brand.name}, we hope it keeps you sipping all day! If you have a minute, we'd love a review: ${SITE_URL}/orders`;
    case "cancelled":
      return `Your ${brand.name} order ${o.id} has been cancelled.${
        o.payment !== "upi" ? "" : o.upi_ref ? " Your payment will be refunded to the same UPI account." : " We didn't receive a UPI reference in time. If you did pay, reply to this email with your UPI reference and we'll refund it or restore your order."
      }`;
  }
}

/** Emails the customer about the order's current status (nothing for "packed"). */
export function notifyCustomer(o: Order) {
  if (o.status === "packed") return Promise.resolve();
  const subject = `Order ${o.id}: ${{ awaiting_payment: "please complete your payment", confirmed: "confirmed", shipped: o.courier ? "shipped" : "dispatched", delivered: "delivered, thank you!", cancelled: "cancelled" }[o.status]}`;
  const body = `Hi ${o.name.split(" ")[0]},\n\n${statusLine(o)}\n\n${items(o)}\n\nTrack your orders: ${SITE_URL}/orders\nQuestions? Reply to this email or write to us at ${SITE_URL}/contact\n\nTeam ${brand.name}`;
  return settle([email(o.email, subject, body), ...(o.telegram_chat ? [telegram(statusLine(o), o.telegram_chat)] : [])]);
}

/**
 * A status change made automatically (test-mode delivery): email the customer, and send the owner a Telegram message
 * with a one-tap WhatsApp link to the customer's number. Texting a number automatically needs a paid SMS/WhatsApp API.
 */
export function notifyStatusChange(o: Order) {
  return Promise.all([
    notifyCustomer(o),
    alertOwner(`📦 ${o.id} is now ${o.status}`, `Tap to send ${o.name.split(" ")[0]} the update on WhatsApp:\n${whatsappLink(o.phone, statusLine(o))}`),
  ]);
}

/** New order: alert the owner and email the customer. */
export function notifyOrderPlaced(o: Order) {
  const pay = o.payment === "cod" ? "Cash on delivery" : "UPI: waiting for the customer to pay";
  return Promise.all([
    alertOwner(
      `🛒 New order ${o.id} · ${formatPrice(o.total)}`,
      `${pay}\n\n${items(o)}\n\n${o.name}, ${o.phone}, ${o.email}\n${o.address}, ${o.pin}\n\n${SITE_URL}/admin/orders/${o.id}`,
    ),
    notifyCustomer(o),
  ]);
}

/**
 * Telegram deep link for order updates: t.me/<bot>?start=<order>_<signature>. The signature stops anyone from
 * subscribing to someone else's order by guessing its number. Null when the bot isn't set up.
 */
const sign = (s: string) => createHmac("sha256", process.env.CRON_SECRET ?? "").update(s).digest("hex");
export const telegramStartCode = (orderId: string) => `${orderId}_${sign(orderId).slice(0, 16)}`;
/** Secret Telegram sends with each webhook call (hex, as Telegram only allows letters, digits, _ and -). */
export const telegramWebhookSecret = () => sign("telegram-webhook");

export async function telegramLink(orderId: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !process.env.CRON_SECRET) return null;
  const res = await fetch(`https://api.telegram.org/bot${token}/getMe`).catch(() => null);
  const bot = res?.ok ? ((await res.json()) as { result: { username: string } }).result.username : null;
  return bot && `https://t.me/${bot}?start=${telegramStartCode(orderId)}`;
}
