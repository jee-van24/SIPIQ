import { setTelegramChat } from "@/lib/db";
import { statusLine, telegram, telegramStartCode, telegramWebhookSecret } from "@/lib/notify";

// Telegram calls this when someone messages the bot (webhook registered at /api/telegram/setup).
// We only act on "/start <order>_<signature>" from an order's link, and save that chat for the order's updates.
export async function POST(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("x-telegram-bot-api-secret-token") !== telegramWebhookSecret()) return new Response("Unauthorized", { status: 401 });
  const update = (await request.json().catch(() => null)) as { message?: { chat: { id: number }; text?: string } } | null;
  const m = update?.message?.text?.match(/^\/start (SIPIQ-\d{6})_[0-9a-f]{16}$/);
  if (!m || update!.message!.text !== `/start ${telegramStartCode(m[1])}`) return new Response(null, { status: 200 });
  const order = await setTelegramChat(m[1], String(update!.message!.chat.id));
  if (order) await telegram(`You're all set: updates for order ${order.id} will arrive here.\n\n${statusLine(order)}`, String(update!.message!.chat.id)).catch(console.error);
  return new Response(null, { status: 200 }); // always 200, or Telegram keeps retrying
}
