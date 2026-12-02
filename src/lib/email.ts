import "server-only";
import type { Order } from "./db";

// Order emails through Resend's REST API. Until the Resend integration is connected (it needs your own sending
// domain), RESEND_API_KEY is missing and this skips sending; the order itself is unaffected.
export async function sendShippedEmail(order: Order) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return console.warn(`[email] RESEND_API_KEY not set, skipped email for ${order.id}`);
  const lines = order.items.map((i) => `${i.quantity} × ${i.title}${i.variant ? ` (${i.variant})` : ""}`).join("\n");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? "SIPIQ <orders@resend.dev>",
      to: order.email,
      subject: `Your SIPIQ order ${order.id} has shipped`,
      text: `Hi ${order.name},\n\nThanks for your order! It has shipped and should arrive by ${order.arrives_by} (3–5 business days).\n\n${lines}\nTotal: ₹${order.total}\n\nTeam SIPIQ`,
    }),
  });
  if (!res.ok) console.error(`[email] Resend ${res.status}: ${await res.text()}`);
}
