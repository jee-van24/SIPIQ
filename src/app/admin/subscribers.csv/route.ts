import { isAdmin } from "@/lib/auth/admin";
import { currentUser } from "@/lib/auth/server";
import { listSubscribers } from "@/lib/db";
import { SITE_URL } from "@/lib/notify";

export async function GET() {
  if (!isAdmin(await currentUser())) return new Response("Not found", { status: 404 });
  const rows = (await listSubscribers()).map((s) => `${s.email},${new Date(s.created_at).toISOString()},${SITE_URL}/unsubscribe?t=${s.token}`);
  return new Response(["email,signed_up,unsubscribe_link", ...rows].join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="sipiq-subscribers.csv"' },
  });
}
