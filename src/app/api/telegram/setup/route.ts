import { requireAdmin } from "@/lib/auth/admin";
import { SITE_URL, telegramWebhookSecret } from "@/lib/notify";

// Visit once while signed in as admin: points the Telegram bot at /api/telegram so customers can opt in to updates.
export async function GET() {
  await requireAdmin();
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !process.env.CRON_SECRET) return new Response("TELEGRAM_BOT_TOKEN or CRON_SECRET is missing.", { status: 500 });
  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: `${SITE_URL}/api/telegram`, secret_token: telegramWebhookSecret(), allowed_updates: ["message"] }),
  });
  return new Response(res.ok ? "Telegram updates are switched on." : `Telegram said: ${await res.text()}`, { status: res.ok ? 200 : 502 });
}
