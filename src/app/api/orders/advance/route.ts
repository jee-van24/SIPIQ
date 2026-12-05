import { after } from "next/server";
import { nextAutoAdvance } from "@/lib/db";
import { advanceOrders, startDeliveryTimer } from "@/lib/expire";

// Free-plan timer for test-mode delivery (AUTO_DELIVERY): Vercel's free cron can't run every few minutes, so this
// function waits for the next order that's due, moves it, and near its own time limit starts a fresh copy of itself.
export const maxDuration = 300;
const BUDGET_MS = 240_000; // hand over well before the 300 s limit
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return new Response("Unauthorized", { status: 401 });

  after(async () => {
    const start = Date.now();
    for (;;) {
      await advanceOrders();
      const wait = await nextAutoAdvance();
      if (wait == null) return; // nothing left to dispatch or deliver
      const left = BUDGET_MS - (Date.now() - start);
      if (wait + 1000 > left) {
        await sleep(left);
        return startDeliveryTimer(); // out of time: a fresh run carries on waiting
      }
      await sleep(wait + 1000);
    }
  });
  return new Response(null, { status: 202 });
}
