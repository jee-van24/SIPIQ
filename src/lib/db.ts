import "server-only";
import { neon } from "@neondatabase/serverless";

// Neon Postgres (Vercel Neon integration). Table created by scripts/migrate.mjs.
const sql = neon(process.env.DATABASE_URL!);

export type OrderItem = { title: string; variant: string; quantity: number; total: number };
export type Order = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  pin: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: string;
  arrives_by: string | Date; // a Date when read back from Postgres
  created_at: string;
};

export async function createOrder(userId: string, o: Omit<Order, "status" | "created_at">) {
  await sql`
    INSERT INTO orders (id, user_id, name, email, phone, address, pin, items, subtotal, discount, total, arrives_by)
    VALUES (${o.id}, ${userId}, ${o.name}, ${o.email}, ${o.phone}, ${o.address}, ${o.pin}, ${JSON.stringify(o.items)},
            ${o.subtotal}, ${o.discount}, ${o.total}, ${o.arrives_by})`;
}

/** Only returns the order if it belongs to this user. */
export async function getOrder(userId: string, id: string) {
  const rows = (await sql`SELECT * FROM orders WHERE id = ${id} AND user_id = ${userId}`) as Order[];
  return rows[0] ?? null;
}

export async function listOrders(userId: string) {
  return (await sql`SELECT * FROM orders WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 50`) as Order[];
}
