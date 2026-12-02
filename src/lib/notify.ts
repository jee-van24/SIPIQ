import "server-only";
import type { Order } from "./db";

// Order notifications over plain REST (no SDKs). Each channel switches on when its env vars are set in Vercel,
// and a failure is only logged: it never affects the order.

const summary = (o: Order) => {
  const items = o.items.map((i) => `${i.quantity} × ${i.title}${i.variant ? ` (${i.variant})` : ""}`).join("\n");
  return `${items}\nTotal: ₹${o.total}${o.discount ? ` (₹${o.discount} launch offer)` : ""}`;
};

async function email(to: string, subject: string, text: string, from = "SIPIQ <onboarding@resend.dev>") {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

async function whatsapp(to: string, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64")}` },
    // Twilio's shared WhatsApp sandbox number unless you set your own sender.
    body: new URLSearchParams({ From: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM ?? "+14155238886"}`, To: `whatsapp:${to}`, Body: body }),
  });
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${await res.text()}`);
}

/** Tells the store owner a new order was booked: email (OWNER_EMAIL) and WhatsApp (OWNER_WHATSAPP). */
export async function notifyOwner(o: Order) {
  const text = `New SIPIQ order ${o.id} (demo, no payment taken)\n\n${summary(o)}\n\nCustomer: ${o.name}, ${o.email}, ${o.phone}\nShip to: ${o.address}, ${o.pin}\nArrives by: ${o.arrives_by}`;
  const jobs: Promise<void>[] = [];
  if (process.env.RESEND_API_KEY && process.env.OWNER_EMAIL) jobs.push(email(process.env.OWNER_EMAIL, `New order ${o.id} · ₹${o.total}`, text));
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.OWNER_WHATSAPP) jobs.push(whatsapp(process.env.OWNER_WHATSAPP, text));
  if (!jobs.length) console.warn(`[notify] no owner alert channel configured for ${o.id}`);
  for (const r of await Promise.allSettled(jobs)) if (r.status === "rejected") console.error("[notify]", r.reason);
}

/** Customer "shipped" email. Needs your own verified sending domain in Resend (RESEND_FROM), so it's off until then. */
export async function notifyCustomer(o: Order) {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) return;
  await email(
    o.email,
    `Your SIPIQ order ${o.id} has shipped`,
    `Hi ${o.name},\n\nThanks for your order! It has shipped and should arrive by ${o.arrives_by} (3–5 business days).\n\n${summary(o)}\n\nTeam SIPIQ`,
    process.env.RESEND_FROM,
  ).catch((e) => console.error("[notify]", e));
}
