import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cookies } from "next/headers";
import { byShopOrder, toProduct, type Product, type ShopifyProduct } from "./products";

// Shopify Storefront API (provisioned by the Vercel Shopify integration; see `vercel integration guide shopify`).
// The catalog is cached and tagged so the webhook can refresh it; carts are never cached.
const endpoint = `https://${process.env.SHOPIFY_STORE_DOMAIN}/api/2025-01/graphql.json`;

async function shopifyFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN!,
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Shopify ${res.status}: ${await res.text()}`);
  const json: { data: T; errors?: { message: string }[] } = await res.json();
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join("\n"));
  return json.data;
}

/* ---------- catalog ---------- */

const PRODUCT_FIELDS = `
  handle title description availableForSale
  variants(first: 100) { nodes { id availableForSale price { amount } selectedOptions { name value } } }
`;

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const data = await shopifyFetch<{ products: { nodes: ShopifyProduct[] } }>(`{ products(first: 50) { nodes { ${PRODUCT_FIELDS} } } }`);
  return data.products.nodes.map(toProduct).sort(byShopOrder);
}

export async function getProduct(handle: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const data = await shopifyFetch<{ product: ShopifyProduct | null }>(
    `query ($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`,
    { handle },
  );
  return data.product && toProduct(data.product);
}

/* ---------- policies ---------- */

export type PolicyKind = "privacyPolicy" | "termsOfService" | "shippingPolicy" | "refundPolicy";
type Policy = { title: string; body: string } | null;

export async function getPolicy(kind: PolicyKind): Promise<Policy> {
  "use cache";
  cacheLife("days");
  cacheTag("policies");
  const data = await shopifyFetch<{ shop: Record<PolicyKind, Policy> }>(`{ shop { ${kind} { title body } } }`);
  return data.shop[kind];
}

/* ---------- cart ---------- */

type Money = { amount: string };
export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money };
  lines: {
    nodes: {
      id: string;
      quantity: number;
      cost: { totalAmount: Money };
      merchandise: { id: string; title: string; product: { title: string; handle: string } };
    }[];
  };
};
type CartResult = { cart: Cart | null; userErrors: { message: string }[] };

const CART_FIELDS = `
  id checkoutUrl totalQuantity
  cost { subtotalAmount { amount } }
  lines(first: 100) { nodes {
    id quantity cost { totalAmount { amount } }
    merchandise { ... on ProductVariant { id title product { title handle } } }
  } }
`;
const RESULT = `cart { ${CART_FIELDS} } userErrors { message }`;

export const CART_COOKIE = "cartId";

/** The visitor's cart, or null if they have none (or it was completed at checkout or expired). */
export async function getCart(): Promise<Cart | null> {
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!id) return null;
  const data = await shopifyFetch<{ cart: Cart | null }>(`query ($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`, { id });
  return data.cart;
}

export const cartApi = {
  create: (lines: { merchandiseId: string; quantity: number }[]) =>
    shopifyFetch<{ cartCreate: CartResult }>(`mutation ($lines: [CartLineInput!]) { cartCreate(input: { lines: $lines }) { ${RESULT} } }`, { lines }).then(
      (d) => d.cartCreate,
    ),
  add: (cartId: string, lines: { merchandiseId: string; quantity: number }[]) =>
    shopifyFetch<{ cartLinesAdd: CartResult }>(`mutation ($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { ${RESULT} } }`, {
      cartId,
      lines,
    }).then((d) => d.cartLinesAdd),
  update: (cartId: string, lines: { id: string; quantity: number }[]) =>
    shopifyFetch<{ cartLinesUpdate: CartResult }>(
      `mutation ($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { ${RESULT} } }`,
      { cartId, lines },
    ).then((d) => d.cartLinesUpdate),
  remove: (cartId: string, lineIds: string[]) =>
    shopifyFetch<{ cartLinesRemove: CartResult }>(`mutation ($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { ${RESULT} } }`, {
      cartId,
      lineIds,
    }).then((d) => d.cartLinesRemove),
};
