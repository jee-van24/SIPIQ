import "server-only";
import { neon } from "@neondatabase/serverless";
import { AUTO_DELIVERY_FROM, DELIVER_MINUTES, DISPATCH_MINUTES, PAY_MINUTES, type Payment, type Status } from "./orders";

// Neon Postgres (free tier). Tables are created by scripts/migrate.mjs.
export const sql = neon(process.env.DATABASE_URL!);

/** `id` is the variant id, used to restock on cancel (missing on old demo orders). */
export type OrderItem = { id?: string; title: string; variant: string; quantity: number; total: number };
export type Order = {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  pin: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: Status;
  payment: Payment;
  upi_ref: string | null;
  courier: string | null;
  tracking_url: string | null;
  telegram_chat: string | null;
  arrives_by: string | Date | null; // a Date when read back from Postgres
  created_at: string | Date;
  updated_at: string | Date;
};
export type NewOrder = Pick<Order, "id" | "name" | "email" | "phone" | "address" | "pin" | "items" | "subtotal" | "discount" | "total" | "payment">;

/**
 * Takes the stock and saves the order in one statement, so both happen or neither does.
 * Throws a Postgres check violation (code 23514) if any line has sold out in the meantime.
 */
export async function createOrder(userId: string, o: NewOrder): Promise<Order> {
  const status: Status = o.payment === "cod" ? "confirmed" : "awaiting_payment";
  const [row] = (await sql`
    WITH taken AS (
      UPDATE variants v SET stock = v.stock - x.quantity
      FROM jsonb_to_recordset(${JSON.stringify(o.items)}::jsonb) AS x(id text, quantity int)
      WHERE v.id = x.id
    )
    INSERT INTO orders (id, user_id, name, email, phone, address, pin, items, subtotal, discount, total, status, payment)
    VALUES (${o.id}, ${userId}, ${o.name}, ${o.email}, ${o.phone}, ${o.address}, ${o.pin}, ${JSON.stringify(o.items)},
            ${o.subtotal}, ${o.discount}, ${o.total}, ${status}, ${o.payment})
    RETURNING *`) as Order[];
  return row;
}

/** Only returns the order if it belongs to this user. */
export async function getOrder(userId: string, id: string) {
  const rows = (await sql`SELECT * FROM orders WHERE id = ${id} AND user_id = ${userId}`) as Order[];
  return rows[0] ?? null;
}

export async function listOrders(userId: string) {
  return (await sql`SELECT * FROM orders WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 50`) as Order[];
}

/** Saves the customer's UPI reference while the order still awaits payment. Returns the order, or null if it can't. */
export async function setUpiRef(userId: string, id: string, utr: string) {
  const rows = (await sql`
    UPDATE orders SET upi_ref = ${utr}, updated_at = now()
    WHERE id = ${id} AND user_id = ${userId} AND status = 'awaiting_payment'
    RETURNING *`) as Order[];
  return rows[0] ?? null;
}

/* ---------- admin ---------- */

export async function adminListOrders(status: Status | null) {
  return (await sql`
    SELECT * FROM orders WHERE ${status}::text IS NULL OR status = ${status}
    ORDER BY created_at DESC LIMIT 200`) as Order[];
}

export async function adminGetOrder(id: string) {
  const rows = (await sql`SELECT * FROM orders WHERE id = ${id}`) as Order[];
  return rows[0] ?? null;
}

/** Moves an order on if it's still in `from` (so double clicks and races do nothing). Returns the updated order or null. */
export async function moveOrder(id: string, from: Status, to: Exclude<Status, "cancelled">, ship?: { courier: string; tracking_url: string; arrives_by: string }) {
  const rows = (await sql`
    UPDATE orders SET status = ${to}, updated_at = now(),
      courier = coalesce(${ship?.courier ?? null}, courier),
      tracking_url = coalesce(${ship?.tracking_url ?? null}, tracking_url),
      arrives_by = coalesce(${ship?.arrives_by ?? null}::date, arrives_by)
    WHERE id = ${id} AND status = ${from}
    RETURNING *`) as Order[];
  return rows[0] ?? null;
}

/**
 * Cancels and restocks in one statement. With an id: that order, if it hasn't shipped.
 * Without: every UPI order whose 5-minute payment window closed with no UPI reference sent,
 * and any still unverified after 48 hours. Returns the cancelled orders.
 */
export async function cancelOrders(id: string | null) {
  return (await sql`
    WITH c AS (
      UPDATE orders SET status = 'cancelled', updated_at = now()
      WHERE CASE WHEN ${id}::text IS NULL
                 THEN status = 'awaiting_payment' AND (
                        (upi_ref IS NULL AND created_at < now() - make_interval(mins => ${PAY_MINUTES}))
                        OR created_at < now() - interval '48 hours')
                 ELSE id = ${id} AND status IN ('awaiting_payment', 'confirmed', 'packed') END
      RETURNING *
    ), back AS (
      SELECT i->>'id' AS id, sum((i->>'quantity')::int) AS n
      FROM c, jsonb_array_elements(c.items) i WHERE i ? 'id' GROUP BY 1
    ), restocked AS (
      UPDATE variants v SET stock = v.stock + back.n FROM back WHERE v.id = back.id
    )
    SELECT * FROM c`) as Order[];
}

/**
 * Test-mode delivery (AUTO_DELIVERY): moves every order that is due one step, confirmed/packed → shipped → delivered.
 * The status check in WHERE makes it safe to run from many places at once: each order moves (and is emailed) once.
 */
export async function autoAdvanceOrders() {
  return (await sql`
    UPDATE orders SET status = CASE WHEN status = 'shipped' THEN 'delivered' ELSE 'shipped' END, updated_at = now()
    WHERE created_at >= ${AUTO_DELIVERY_FROM}
      AND ((status IN ('confirmed', 'packed') AND updated_at <= now() - make_interval(mins => ${DISPATCH_MINUTES}))
        OR (status = 'shipped' AND courier IS NULL AND updated_at <= now() - make_interval(mins => ${DELIVER_MINUTES - DISPATCH_MINUTES})))
    RETURNING *`) as Order[];
}

/** Milliseconds until the next order is due to move, or null if none is waiting. */
export async function nextAutoAdvance() {
  const [r] = await sql`
    SELECT extract(epoch FROM min(updated_at + make_interval(mins => CASE WHEN status = 'shipped' THEN ${DELIVER_MINUTES - DISPATCH_MINUTES}::int ELSE ${DISPATCH_MINUTES}::int END)) - now()) * 1000 AS ms
    FROM orders WHERE created_at >= ${AUTO_DELIVERY_FROM} AND (status IN ('confirmed', 'packed') OR (status = 'shipped' AND courier IS NULL))`;
  return r.ms == null ? null : Math.max(0, Number(r.ms));
}

/** Remembers the Telegram chat a customer opened from their order's link. */
export async function setTelegramChat(id: string, chat: string) {
  const [o] = await sql`UPDATE orders SET telegram_chat = ${chat} WHERE id = ${id} RETURNING *`;
  return o as Order | undefined;
}

export type VariantRow = { id: string; product: string; title: string; color: string; size: string | null; price: number; stock: number; active: boolean };

export async function adminListVariants() {
  return (await sql`
    SELECT v.id, v.product, p.title, v.color, v.size, v.price, v.stock, v.active
    FROM variants v JOIN products p ON p.handle = v.product ORDER BY p.sort, v.sort`) as VariantRow[];
}

export async function adminUpdateVariant(id: string, price: number, stock: number, active: boolean) {
  await sql`UPDATE variants SET price = ${price}, stock = ${stock}, active = ${active} WHERE id = ${id}`;
}

/** Variants at or below `limit` after an order, for the low-stock alert. */
export async function lowStock(ids: string[], limit = 5) {
  return (await sql`
    SELECT v.id, p.title, v.color, v.size, v.stock FROM variants v JOIN products p ON p.handle = v.product
    WHERE v.id = ANY(${ids}) AND v.stock <= ${limit}`) as Pick<VariantRow, "id" | "title" | "color" | "size" | "stock">[];
}

/* ---------- contact messages ---------- */

export type Message = { id: number; name: string; email: string; body: string; handled: boolean; created_at: string | Date };

/** Saves a contact message unless this IP already sent 3 in the last hour. Returns false when rate-limited. */
export async function addMessage(name: string, email: string, body: string, ipHash: string) {
  const rows = await sql`
    INSERT INTO messages (name, email, body, ip_hash)
    SELECT ${name}, ${email}, ${body}, ${ipHash}
    WHERE (SELECT count(*) FROM messages WHERE ip_hash = ${ipHash} AND created_at > now() - interval '1 hour') < 3
    RETURNING id`;
  return rows.length > 0;
}

export async function listMessages() {
  return (await sql`SELECT id, name, email, body, handled, created_at FROM messages ORDER BY handled, created_at DESC LIMIT 200`) as Message[];
}

export async function setMessageHandled(id: number, handled: boolean) {
  await sql`UPDATE messages SET handled = ${handled} WHERE id = ${id}`;
}

/* ---------- launch-update subscribers ---------- */

export type Subscriber = { email: string; token: string; created_at: string | Date };

export async function addSubscriber(email: string) {
  await sql`INSERT INTO subscribers (email) VALUES (${email.toLowerCase()}) ON CONFLICT DO NOTHING`;
}

/** Returns the removed email, or null if the token is unknown (already unsubscribed). */
export async function removeSubscriber(token: string) {
  const rows = (await sql`DELETE FROM subscribers WHERE token = ${token} RETURNING email`) as { email: string }[];
  return rows[0]?.email ?? null;
}

export async function listSubscribers() {
  return (await sql`SELECT email, token, created_at FROM subscribers ORDER BY created_at DESC`) as Subscriber[];
}

/* ---------- reviews ---------- */

export type Review = { order_id: string; name: string; rating: number; body: string; approved: boolean; created_at: string | Date };

/** One review per delivered order; editing it sends it back for approval. Returns false if the order can't be reviewed. */
export async function saveReview(userId: string, orderId: string, rating: number, body: string) {
  const rows = await sql`
    INSERT INTO reviews (order_id, user_id, name, rating, body)
    SELECT id, user_id, name, ${rating}, ${body} FROM orders WHERE id = ${orderId} AND user_id = ${userId} AND status = 'delivered'
    ON CONFLICT (order_id) DO UPDATE SET rating = excluded.rating, body = excluded.body, approved = false, created_at = now()
    RETURNING order_id`;
  return rows.length > 0;
}

export async function getReview(userId: string, orderId: string) {
  const rows = (await sql`SELECT * FROM reviews WHERE order_id = ${orderId} AND user_id = ${userId}`) as Review[];
  return rows[0] ?? null;
}

export async function listReviews(approvedOnly: boolean) {
  return (await sql`
    SELECT order_id, name, rating, body, approved, created_at FROM reviews
    WHERE approved OR NOT ${approvedOnly} ORDER BY approved, created_at DESC LIMIT 100`) as Review[];
}

export async function setReviewApproved(orderId: string, approved: boolean) {
  await sql`UPDATE reviews SET approved = ${approved} WHERE order_id = ${orderId}`;
}

/* ---------- checkout feedback ---------- */

export type Feedback = { order_id: string; name: string; rating: number; body: string; created_at: string | Date };

/** One rating of the shopping experience per order, editable. Returns false if the order isn't this user's. */
export async function saveFeedback(userId: string, orderId: string, rating: number, body: string) {
  const rows = await sql`
    INSERT INTO feedback (order_id, user_id, name, rating, body)
    SELECT id, user_id, name, ${rating}, ${body} FROM orders WHERE id = ${orderId} AND user_id = ${userId}
    ON CONFLICT (order_id) DO UPDATE SET rating = excluded.rating, body = excluded.body, created_at = now()
    RETURNING order_id`;
  return rows.length > 0;
}

export async function getFeedback(userId: string, orderId: string) {
  const rows = (await sql`SELECT * FROM feedback WHERE order_id = ${orderId} AND user_id = ${userId}`) as Feedback[];
  return rows[0] ?? null;
}

export async function listFeedback() {
  return (await sql`SELECT order_id, name, rating, body, created_at FROM feedback ORDER BY created_at DESC LIMIT 100`) as Feedback[];
}
