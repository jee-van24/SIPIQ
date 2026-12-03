import { revalidateTag } from "next/cache";
import { expireUnpaid } from "@/lib/expire";

// Daily (vercel.json) backstop: cancels UPI orders whose payment window closed and puts their stock back.
// Vercel sends CRON_SECRET as a bearer token; anyone else gets a 401.
export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return new Response("Unauthorized", { status: 401 });
  const cancelled = await expireUnpaid();
  if (cancelled.length) revalidateTag("products", { expire: 0 });
  return Response.json({ cancelled: cancelled.map((o) => o.id) });
}
