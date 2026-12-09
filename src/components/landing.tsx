import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import type { ReactNode } from "react";
import { ColorwayPicker } from "./ColorwayPicker";
import { HeroHeadline } from "./HeroHeadline";
import { MobileBuyBar } from "./MobileBuyBar";
import { OfferPrice } from "./OfferPrice";
import { HeroScene } from "./three";
import { brand } from "@/lib/brand";
import { getProduct } from "@/lib/catalog";
import { listReviews } from "@/lib/db";

// Said beside every Buy button: the checkout works, but it only ever makes test orders.
const CONCEPT_NOTE = `${brand.product} is a design concept: orders are test orders and nothing ships.`;

const wrap = "mx-auto max-w-6xl px-6";
const h2 = "font-display text-4xl font-bold tracking-tight md:text-6xl";

export async function Hero() {
  const bottle = await getProduct("sipiq");
  return (
    // Fills the screen below the header (4rem) and the offer bar (2.25rem), so the buy row is above the fold.
    <section className="relative h-[calc(100svh-6.25rem)] min-h-[640px] overflow-hidden">
      <HeroScene />

      {/* Headline spans the full width around the bottle; the overlay ignores the pointer so the 3D scene stays interactive. */}
      <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between px-6 pt-10 pb-10 md:px-12 md:pt-[14vh]">
        <HeroHeadline bottomId="hero-bottom" />

        <div id="hero-bottom" className="flex flex-wrap items-end justify-between gap-8">
          <div className="pointer-events-auto max-w-sm space-y-5">
            <p className="text-lg">
              {brand.product} keeps drinks hot for 12 hours or cold for 24, and counts every sip toward the goal you set on the lid.
            </p>
            <Link
              href="/shop/sipiq"
              className="btn px-7 py-4"
            >
              Buy {brand.product}
              {bottle && (
                <>
                  , <OfferPrice price={bottle.price} />
                </>
              )}
            </Link>
            <p className="text-sm text-muted">{CONCEPT_NOTE}</p>
            <Link href="#specs" className="link text-sm sm:hidden">
              Skip the tour and see the details
            </Link>
          </div>
          <div className="pointer-events-auto">
            <ColorwayPicker />
            <p className="mt-3 text-sm text-muted">Or tap a bottle floating in the background.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export async function BuyBar() {
  const bottle = await getProduct("sipiq");
  return bottle ? <MobileBuyBar price={bottle.price} /> : null;
}

/** Each size and its price, shown inside the Capacity spec. */
export async function SizePrices() {
  const bottle = await getProduct("sipiq");
  return (
    <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
      {bottle?.sizes?.map((s) => (
        <li key={s.label}>
          <p className="font-semibold">{s.label}</p>
          <p className="text-muted">
            <OfferPrice price={s.price} />
          </p>
        </li>
      ))}
    </ul>
  );
}

const MIN_REVIEWS = 5; // below this the section stays hidden: a handful of test reviews isn't evidence of anything

// Approved reviews (moderated in /admin/reviews). Only delivered orders can be reviewed, and SIPIQ is a concept, so every order is a test order.
export async function Reviews() {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");
  const all = await listReviews(true);
  if (all.length < MIN_REVIEWS) return null;
  const avg = all.reduce((sum, r) => sum + r.rating, 0) / all.length;
  // Empty stars are outlines, so a 1-star review can't pass for a 5-star one at a glance.
  const stars = (n: number) => (
    <span role="img" aria-label={`${n} out of 5 stars`} className="text-accent">
      {"★".repeat(n)}
      {"☆".repeat(5 - n)}
    </span>
  );
  return (
    <section id="reviews" className={`${wrap} scroll-mt-20 py-24`}>
      <h2 className={h2}>Reviews from test orders</h2>
      <p className="mt-4 flex flex-wrap items-baseline gap-3 text-lg text-muted">
        <span className="font-display text-4xl font-bold text-fg">{all.length}</span>
        <span>reviews from test orders, averaging</span>
        <span className="font-semibold text-fg">{avg.toFixed(1)}</span>
        {stars(Math.round(avg))}
      </p>
      <ul className="mt-12 grid gap-6 md:grid-cols-3">
        {all.slice(0, 6).map((r) => (
          <li key={r.order_id}>
            <figure className="card flex h-full flex-col p-7">
              {stars(r.rating)}
              {r.body && <blockquote className="mt-3 font-display text-lg leading-snug">“{r.body}”</blockquote>}
              <figcaption className="mt-auto pt-5 text-sm text-muted">
                <span className="font-medium text-fg">{r.name.split(" ")[0]}</span> · Test order ·{" "}
                {new Date(r.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

const faqs: [string, ReactNode][] = [
  [
    `Is ${brand.product} real? Can I buy one?`,
    `Not yet. ${brand.product} is a design concept: the bottle, its specs and its prices were made for this site, and no bottles are made or shipped. You can place a test order to see how buying would work, but nothing arrives.`,
  ],
  ["How does it know what I drank?", "A level sensor inside the bottle measures what's in it. Every drop in level is logged as a sip, whatever the drink, and a rise is logged as a refill."],
  ["Can I put hot drinks in it?", "Yes. The vacuum-insulated body keeps drinks hot for up to 12 hours or cold for up to 24."],
  ["How long does the battery last?", "Up to 14 days per charge with the magnetic USB-C cable."],
  ["Is it dishwasher safe?", "The steel body is. Hand-wash the smart lid."],
  [
    "What would shipping and returns be?",
    <>
      Free shipping across India and a 30-day trial: if it isn&apos;t for you, return it for a full refund. Test orders
      go through the same steps under My orders. The{" "}
      <Link href="/shipping" className="underline">
        shipping
      </Link>{" "}
      and{" "}
      <Link href="/refunds" className="underline">
        refund
      </Link>{" "}
      policies have the details.
    </>,
  ],
  ["Is there a store I can visit?", "No. If it's ever made, Bengaluru, Mumbai and Delhi would get a store first."],
];

export function Faq() {
  return (
    <section className={`${wrap} py-24`}>
      <h2 className={h2}>Questions</h2>
      <div className="mt-12 divide-y divide-border border-y border-border">
        {faqs.map(([q, a]) => (
          <details key={q} className="group">
            <summary className="flex cursor-pointer list-none justify-between gap-4 py-5 text-lg font-medium">
              {q} <span className="text-muted transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="max-w-2xl pb-5 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export async function Cta() {
  const bottle = await getProduct("sipiq");
  return (
    <section id="cta" className={`${wrap} py-24`}>
      <div className="rounded-card bg-accent px-8 py-20 text-center text-accent-fg">
        <h2 className={`${h2} text-balance`}>Drink more without thinking about it.</h2>
        <Link href="/shop/sipiq" className="btn mt-10 bg-accent-fg px-7 py-4 text-accent">
          Buy {brand.product}
          {bottle && (
            <>
              , <OfferPrice price={bottle.price} />
            </>
          )}
        </Link>
        <p className="mx-auto mt-4 max-w-md text-sm">{CONCEPT_NOTE}</p>
      </div>
    </section>
  );
}
