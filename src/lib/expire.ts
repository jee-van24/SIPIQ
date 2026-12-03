import "server-only";
import { after } from "next/server";
import { cancelOrders } from "./db";
import { notifyCustomer } from "./notify";

/**
 * Cancels UPI orders whose payment window has closed, restocks them and emails each customer.
 * Vercel's free cron runs once a day, so pages that show orders call this too.
 */
export async function expireUnpaid() {
  const cancelled = await cancelOrders(null);
  if (cancelled.length) after(() => Promise.all(cancelled.map(notifyCustomer)));
  return cancelled;
}
