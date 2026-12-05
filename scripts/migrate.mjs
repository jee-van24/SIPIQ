// Creates and upgrades every table. Safe to run again. Run with: npm run db:migrate (reads DATABASE_URL from .env.local).
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

/* ---------- catalog ---------- */
await sql`
  CREATE TABLE IF NOT EXISTS products (
    handle      text PRIMARY KEY,
    title       text NOT NULL,
    description text NOT NULL DEFAULT '',
    sort        integer NOT NULL DEFAULT 99,
    active      boolean NOT NULL DEFAULT true
  )`;
await sql`
  CREATE TABLE IF NOT EXISTS variants (
    id       text PRIMARY KEY,
    product  text NOT NULL REFERENCES products (handle),
    color    text NOT NULL,
    size     text,
    price    integer NOT NULL CHECK (price > 0),
    stock    integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
    sort     integer NOT NULL DEFAULT 0,
    active   boolean NOT NULL DEFAULT true
  )`;

// Seed from scripts/products.csv (Shopify export format) without touching rows that already exist.
const parseCsvLine = (line) => [...line.matchAll(/("([^"]*(?:""[^"]*)*)"|[^,]*)(,|$)/g)].slice(0, -1).map((m) => (m[2] ?? m[1]).replace(/""/g, '"'));
const [header, ...rows] = readFileSync(new URL("products.csv", import.meta.url), "utf8").trim().split("\n").map(parseCsvLine);
const col = (row, name) => row[header.indexOf(name)];
let product = null;
for (const [i, row] of rows.entries()) {
  const handle = col(row, "Handle");
  if (col(row, "Title")) {
    product = handle;
    const description = col(row, "Body (HTML)").replace(/<[^>]+>/g, "").trim();
    await sql`INSERT INTO products (handle, title, description, sort) VALUES (${handle}, ${col(row, "Title")}, ${description}, ${i}) ON CONFLICT DO NOTHING`;
  }
  if (handle !== product) throw new Error(`products.csv row ${i + 2}: variant before its product`);
  await sql`
    INSERT INTO variants (id, product, color, size, price, stock, sort)
    VALUES (${col(row, "Variant SKU")}, ${handle}, ${col(row, "Option1 Value")}, ${col(row, "Option2 Value") || null},
            ${Math.round(Number(col(row, "Variant Price")))}, ${Number(col(row, "Variant Inventory Qty"))}, ${i})
    ON CONFLICT DO NOTHING`;
}

/* ---------- orders ---------- */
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
    status      text NOT NULL,
    arrives_by  date,
    created_at  timestamptz NOT NULL DEFAULT now()
  )`;
await sql`CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id, created_at DESC)`;
// Upgrades from the demo-checkout table.
await sql`ALTER TABLE orders ALTER COLUMN status DROP DEFAULT`;
await sql`ALTER TABLE orders ALTER COLUMN arrives_by DROP NOT NULL`;
await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment text NOT NULL DEFAULT 'cod'`;
await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS upi_ref text`;
await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS courier text`;
await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_url text`;
await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()`;
await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS telegram_chat text`; // customer opted in to Telegram updates
await sql`CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status, created_at DESC)`;

/* ---------- landing page ---------- */
await sql`
  CREATE TABLE IF NOT EXISTS messages (
    id          serial PRIMARY KEY,
    name        text NOT NULL,
    email       text NOT NULL,
    body        text NOT NULL,
    ip_hash     text NOT NULL,
    handled     boolean NOT NULL DEFAULT false,
    created_at  timestamptz NOT NULL DEFAULT now()
  )`;
await sql`
  CREATE TABLE IF NOT EXISTS subscribers (
    email       text PRIMARY KEY,
    token       text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
    created_at  timestamptz NOT NULL DEFAULT now()
  )`;
await sql`
  CREATE TABLE IF NOT EXISTS reviews (
    order_id    text PRIMARY KEY REFERENCES orders (id),
    user_id     text NOT NULL,
    name        text NOT NULL,
    rating      integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body        text NOT NULL,
    approved    boolean NOT NULL DEFAULT false,
    created_at  timestamptz NOT NULL DEFAULT now()
  )`;
await sql`
  CREATE TABLE IF NOT EXISTS feedback (
    order_id    text PRIMARY KEY REFERENCES orders (id),
    user_id     text NOT NULL,
    name        text NOT NULL,
    rating      integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body        text NOT NULL DEFAULT '',
    created_at  timestamptz NOT NULL DEFAULT now()
  )`;

const [{ n }] = await sql`SELECT count(*)::int AS n FROM variants`;
console.log(`tables ready · ${n} variants`);
