import { revalidateTag } from "next/cache";
import { verifyShopifyHmac } from "@/lib/webhook";

// Shopify calls this when products, prices or stock change (set up in Shopify admin → Notifications → Webhooks).
// It only refreshes the cached catalog and policies; Shopify itself enforces stock and prices at checkout.
export async function POST(request: Request) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook secret not configured", { status: 503 });
  const body = await request.text(); // raw body: the signature is over the exact bytes
  if (!verifyShopifyHmac(body, request.headers.get("x-shopify-hmac-sha256"), secret)) {
    return new Response("Invalid signature", { status: 401 });
  }
  revalidateTag("products", "max");
  revalidateTag("policies", "max");
  return new Response("ok");
}
