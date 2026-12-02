import { revalidateTag } from "next/cache";
import { cancelOrders } from "@/lib/db";
import { notifyCustomer } from "@/lib/notify";

// Daily (vercel.json): cancels UPI orders left unpaid for 48 hours and puts their stock back.
// Vercel sends CRON_SECRET as a bearer token; anyone else gets a 401.
export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return new Response("Unauthorized", { status: 401 });
  const cancelled = await cancelOrders(null);
  if (cancelled.length) revalidateTag("products", { expire: 0 });
  await Promise.all(cancelled.map(notifyCustomer));
  return Response.json({ cancelled: cancelled.map((o) => o.id) });
}
