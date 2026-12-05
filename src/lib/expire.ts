import "server-only";
import { after } from "next/server";
import { autoAdvanceOrders, cancelOrders } from "./db";
import { notifyCustomer, notifyStatusChange, SITE_URL } from "./notify";
import { AUTO_DELIVERY } from "./orders";

/**
 * Cancels UPI orders whose payment window has closed, restocks them and emails each customer.
 * Vercel's free cron runs once a day, so pages that show orders call this too. It also catches up on
 * test-mode delivery steps (see AUTO_DELIVERY) that fell due.
 */
export async function expireUnpaid() {
  const cancelled = await cancelOrders(null);
  if (cancelled.length) after(() => Promise.all(cancelled.map(notifyCustomer)));
  if (AUTO_DELIVERY) after(advanceOrders);
  return cancelled;
}

/** Moves every order that is due one delivery step and sends its messages. Safe to run concurrently. */
export async function advanceOrders() {
  const moved = await autoAdvanceOrders();
  await Promise.all(moved.map(notifyStatusChange));
  return moved;
}

/**
 * Starts the delivery timer (app/api/orders/advance) for orders that are now waiting to be dispatched or delivered.
 * Production only on Vercel: preview URLs sit behind Vercel's login. Locally it calls the dev server.
 * shortcut: every kick starts its own timer and they run side by side until nothing is due; fine at test volumes.
 */
export async function startDeliveryTimer() {
  const base = process.env.VERCEL ? (process.env.VERCEL_ENV === "production" ? SITE_URL : null) : `http://localhost:${process.env.PORT ?? 3000}`;
  if (!AUTO_DELIVERY || !base || !process.env.CRON_SECRET) return console.warn("[delivery] timer not started (off, preview or no CRON_SECRET): pages catch up instead");
  await fetch(`${base}/api/orders/advance`, { method: "POST", headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } }).catch((e) =>
    console.error("[delivery] timer start failed", e),
  );
}
