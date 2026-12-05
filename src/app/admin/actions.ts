"use server";
import { refresh, updateTag } from "next/cache";
import { after } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { adminUpdateVariant, cancelOrders, moveOrder, setMessageHandled, setReviewApproved } from "@/lib/db";
import { startDeliveryTimer } from "@/lib/expire";
import { notifyCustomer } from "@/lib/notify";
import { canMove, STATUSES, type Status } from "@/lib/orders";

export type AdminState = { error?: string; ok?: string };

/** Bound per button: moveOrderAction.bind(null, id, from, to). Shipping reads courier, tracking link and arrival date from the form. */
export async function moveOrderAction(id: string, from: Status, to: Status, _prev: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  if (!STATUSES.includes(from) || !canMove(from, to)) return { error: "That step isn't allowed." };
  let order;
  if (to === "cancelled") {
    [order] = await cancelOrders(id);
    updateTag("products"); // stock went back
  } else if (to === "shipped") {
    const courier = String(form.get("courier") ?? "").trim().slice(0, 60);
    const tracking_url = String(form.get("tracking_url") ?? "").trim();
    const arrives_by = String(form.get("arrives_by") ?? "");
    if (!courier) return { error: "Enter the courier." };
    if (tracking_url && !/^https?:\/\/\S{3,500}$/.test(tracking_url)) return { error: "The tracking link must start with https://" };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(arrives_by)) return { error: "Pick the expected delivery date." };
    order = await moveOrder(id, from, to, { courier, tracking_url, arrives_by });
  } else {
    order = await moveOrder(id, from, to);
  }
  if (!order) return { error: "The order changed in the meantime. Refresh the page." };
  after(async () => {
    await notifyCustomer(order);
    if (order.status === "confirmed" || order.status === "packed") await startDeliveryTimer(); // e.g. UPI payment checked
  });
  refresh();
  return { ok: "Saved. The customer has been emailed." };
}

export async function updateVariantAction(id: string, _prev: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const price = Number(form.get("price")), stock = Number(form.get("stock"));
  if (!Number.isInteger(price) || price < 1 || price > 1_000_000) return { error: "Price must be a whole number of rupees." };
  if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) return { error: "Stock must be 0 or more." };
  await adminUpdateVariant(id, price, stock, form.get("active") === "on");
  updateTag("products");
  return { ok: "Saved" };
}

export async function setMessageHandledAction(id: number, handled: boolean) {
  await requireAdmin();
  await setMessageHandled(id, handled);
  refresh();
}

export async function setReviewApprovedAction(orderId: string, approved: boolean) {
  await requireAdmin();
  await setReviewApproved(orderId, approved);
  updateTag("reviews");
  refresh();
}
