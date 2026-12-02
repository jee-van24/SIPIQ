// Creates the orders table. Run with: npm run db:migrate (reads DATABASE_URL from .env.local).
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
await sql`
  CREATE TABLE IF NOT EXISTS orders (
    id          text PRIMARY KEY,
    user_id     text NOT NULL,
    name        text NOT NULL,
    email       text NOT NULL,
    phone       text NOT NULL,
    address     text NOT NULL,
    pin         text NOT NULL,
    items       jsonb NOT NULL,
    subtotal    integer NOT NULL,
    discount    integer NOT NULL,
    total       integer NOT NULL,
    status      text NOT NULL DEFAULT 'shipped',
    arrives_by  date NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
  )`;
await sql`CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id, created_at DESC)`;
console.log("orders table ready");
