"use server";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { currentUser } from "@/lib/auth/server";
import { saveReview } from "@/lib/db";
import { alertOwner, SITE_URL } from "@/lib/notify";

export type ReviewState = { error?: string; ok?: boolean };

export async function reviewOrder(orderId: string, _prev: ReviewState, form: FormData): Promise<ReviewState> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=/checkout/thanks/${orderId}`);
  const rating = Number(form.get("rating"));
  const body = String(form.get("body") ?? "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Pick 1 to 5 stars." };
  if (body.length < 10 || body.length > 600) return { error: "Please write 10 to 600 characters." };
  if (!(await saveReview(user.id, orderId, rating, body))) return { error: "You can review an order once it's delivered." };
  after(() => alertOwner(`⭐ New ${rating}-star review on ${orderId}`, `${body}\n\nApprove it: ${SITE_URL}/admin/reviews`));
  refresh();
  return { ok: true };
}
