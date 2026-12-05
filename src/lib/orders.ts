// Order statuses, UPI payment links and WhatsApp share links. No imports, so `node --test` can load it directly.

export const STATUSES = ["awaiting_payment", "confirmed", "packed", "shipped", "delivered", "cancelled"] as const;
export type Status = (typeof STATUSES)[number];
export type Payment = "upi" | "cod";

export const STATUS_LABEL: Record<Status, string> = {
  awaiting_payment: "Awaiting payment",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** Which statuses an order may move to from each status. Cancelling restocks, so it's only allowed before shipping. */
export const NEXT: Record<Status, Status[]> = {
  awaiting_payment: ["confirmed", "cancelled"],
  confirmed: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};
export const canMove = (from: string, to: string) => (NEXT[from as Status] ?? []).includes(to as Status);

/** The steps a customer sees on the order timeline (everything but cancelled). */
export const TIMELINE: Status[] = ["awaiting_payment", "confirmed", "packed", "shipped", "delivered"];

/** Minutes a UPI order waits for the customer's payment reference before it's cancelled and restocked. */
export const PAY_MINUTES = 5;
/** When a UPI order's payment window closes (ms since epoch). */
export const payDeadline = (createdAt: string | Date) => new Date(createdAt).getTime() + PAY_MINUTES * 60_000;
/** The payment window as the server sees it right now. */
export const payWindow = (createdAt: string | Date, now = Date.now()) => ({ now, deadline: payDeadline(createdAt), closed: now > payDeadline(createdAt) });

/**
 * Test-mode delivery, so the whole email flow can be checked in minutes: a confirmed order is marked dispatched
 * DISPATCH_MINUTES after it was confirmed, and delivered DELIVER_MINUTES after. Set AUTO_DELIVERY to false to ship by hand.
 */
export const AUTO_DELIVERY = true;
export const DISPATCH_MINUTES = 5;
export const DELIVER_MINUTES = 10;
/** Orders placed before test-mode delivery was switched on are shipped by hand, so they get no surprise emails. */
export const AUTO_DELIVERY_FROM = "2026-12-05T08:30:00Z";

/** A UPI deep link: opens GPay, PhonePe, Paytm etc. with the payee, amount and order id filled in. */
export function upiLink({ upiId, payee, amount, orderId }: { upiId: string; payee: string; amount: number; orderId: string }) {
  const q = new URLSearchParams({ pa: upiId, pn: payee, am: amount.toFixed(2), cu: "INR", tn: orderId });
  return `upi://pay?${q.toString().replace(/\+/g, "%20")}`;
}

/** UPI transaction reference (UTR/RRN): 12 digits. */
export const isUtr = (s: string) => /^\d{12}$/.test(s);

/** Opens WhatsApp (app or web) with a message to an Indian mobile number already typed; you press send. */
export const whatsappLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "").replace(/^(?!91)(\d{10})$/, "91$1")}?text=${encodeURIComponent(text)}`;

/** The date `days` business days after `now`, as YYYY-MM-DD in India time (skips Sundays). */
export function businessDaysFrom(now: number, days: number) {
  const d = new Date(now + 5.5 * 3600_000);
  while (days > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0) days--;
  }
  return d.toISOString().slice(0, 10);
}
