import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import type { ReactNode } from "react";
import { ColorwayPicker } from "./ColorwayPicker";
import { HeroHeadline } from "./HeroHeadline";
import { Reveal } from "./Reveal";
import { HeroScene, SizesScene } from "./three";
import { brand } from "@/lib/brand";
import { formatPrice } from "@/lib/products";
import { getProduct } from "@/lib/catalog";
import { listReviews } from "@/lib/db";
import { stores } from "@/content/stores";

const wrap = "mx-auto max-w-6xl px-6";
const h2 = "font-display text-4xl font-bold tracking-tight md:text-6xl";

export async function Hero() {
  const bottle = await getProduct("sipiq");
  return (
    <section className="relative h-[calc(100svh-4rem)] min-h-[640px] overflow-hidden">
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
              {bottle && `, ${formatPrice(bottle.price)}`}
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

const benefits = [
  ["Healthier by habit", "Small, steady sips add up. A daily goal on the lid turns drinking enough water into something you stop having to think about."],
  ["Hot or cold, all day", "24 hours cold, 12 hours hot. One bottle for your morning coffee and your evening workout."],
  ["Goes where you go", "A leak-proof lid and sizes that fit a cup holder, a bike cage or a gym bag."],
  ["Charge twice a month", "Up to 14 days on a charge. Snap on the magnetic USB-C cable and you're set."],
];

export async function WhySipiq() {
  const bottle = await getProduct("sipiq");
  return (
    <section id="why" className={`${wrap} py-24`}>
      <h2 className={h2}>Built for how you live.</h2>
      <div className="mt-14 grid items-center gap-14 md:grid-cols-2 [&>*]:min-w-0">
        <ul className="space-y-9">
          {benefits.map(([title, body], i) => (
            <li key={title}>
              <Reveal delay={i * 140}>
                <h3 className="font-display text-2xl font-semibold">{title}</h3>
                <p className="mt-2 max-w-md text-muted">{body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <div>
          <SizesScene />
          <ul className="grid grid-cols-3 text-center">
            {bottle?.sizes?.map((s) => (
              <li key={s.label}>
                <p className="font-semibold">{s.label}</p>
                <p className="text-sm text-muted">{formatPrice(s.price)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <Link href="/shop/sipiq" className="btn px-7 py-4">
              Choose your size
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// An endless right-to-left strip of review cards; the second run is a copy so the loop has no seam.
function ReviewStrip({ reviews, stars }: { reviews: Awaited<ReturnType<typeof listReviews>>; stars: (n: number) => ReactNode }) {
  const cards = Array.from({ length: Math.ceil(6 / reviews.length) }, () => reviews).flat(); // enough cards to fill a wide screen
  const run = (copy: number) => (
    <ul aria-hidden={copy > 0} className="flex shrink-0 gap-6 pr-6">
      {cards.map((r, i) => (
        <li key={i} className="w-80 shrink-0">
          <figure className="card flex h-full flex-col p-7">
            {stars(r.rating)}
            {r.body && <blockquote className="mt-3 font-display text-lg leading-snug">“{r.body}”</blockquote>}
            <figcaption className="mt-auto pt-5 text-sm text-muted">
              <span className="font-medium text-fg">{r.name.split(" ")[0]}</span> · Verified buyer ·{" "}
              {new Date(r.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="mt-12 overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
      <div className="marquee flex w-max items-stretch" style={{ animationDuration: `${cards.length * 7}s` }}>
        {run(0)}
        {run(1)}
      </div>
    </div>
  );
}

// Approved customer reviews (moderated in /admin/reviews). Only delivered orders can be reviewed, so every one is from a real buyer.
export async function Reviews() {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");
  const all = await listReviews(true);
  const avg = all.length ? all.reduce((sum, r) => sum + r.rating, 0) / all.length : 0;
  const stars = (n: number) => (
    <span aria-label={`${n} out of 5 stars`} className="text-accent">
      {"★".repeat(n)}
      <span className="text-muted">{"★".repeat(5 - n)}</span>
    </span>
  );
  return (
    <section id="reviews" className="scroll-mt-20 py-24">
      <div className={wrap}>
        <h2 className={h2}>What customers say</h2>
        {all.length ? (
          <p className="mt-4 flex flex-wrap items-baseline gap-3 text-lg text-muted">
            <span className="font-display text-4xl font-bold text-fg">{all.length}</span>
            <span>{all.length === 1 ? "customer has" : "customers have"} reviewed {brand.product}, averaging</span>
            <span className="font-semibold text-fg">{avg.toFixed(1)}</span>
            {stars(Math.round(avg))}
          </p>
        ) : (
          <div className="card mt-12 p-8 md:p-10">
            <p className="font-display text-2xl font-semibold">No reviews yet.</p>
            <p className="mt-2 max-w-xl text-muted">
              Only customers whose order has been delivered can leave a review, so every review here comes from a real buyer.
              The first ones will show up here as soon as they arrive.
            </p>
          </div>
        )}
      </div>
      {all.length > 0 && <ReviewStrip reviews={all.slice(0, 20)} stars={stars} />}
      <p className={`${wrap} mt-6 text-sm text-muted`}>Reviews come only from delivered orders. We don&apos;t edit them or pay for them.</p>
    </section>
  );
}

export function Stores() {
  // Two identical runs (each long enough to fill a wide screen) slide left by one run's width, so the loop has no seam.
  const run = (copy: number) => (
    <ul aria-hidden={copy > 0} className="flex shrink-0 items-center">
      {[...stores, ...stores].map((s, i) => (
        <li key={i} className="flex items-center">
          <span className="px-8 font-display text-6xl font-bold tracking-tight md:px-14 md:text-8xl">{s.city}</span>
          <span className="ripple relative size-3 rounded-full bg-accent" />
        </li>
      ))}
    </ul>
  );
  return (
    <section id="stores" className="scroll-mt-20 py-24">
      <div className={wrap}>
        <h2 className={h2}>Our stores</h2>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Feel the weight, twist the lid and see every colourway side by side at a {brand.name} store.
        </p>
      </div>
      <div className="mt-14 overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <div className="marquee flex w-max">
          {run(0)}
          {run(1)}
        </div>
      </div>
      <ul className={`${wrap} mt-14 grid gap-6 md:grid-cols-3`}>
        {stores.map((s, i) => (
          <li key={s.city}>
            <Reveal delay={i * 140}>
              <article className="card flex h-full flex-col p-7">
                <h3 className="font-display text-3xl font-bold tracking-tight">{s.city}</h3>
                <p className="mt-2">{s.area}</p>
                <p className="mt-1 text-sm text-muted">{s.hours}</p>
                {s.maps && (
                  <a href={s.maps} target="_blank" rel="noreferrer" className="mt-6 self-start font-medium text-accent underline-offset-4 hover:underline">
                    Get directions
                  </a>
                )}
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

const faqs: [string, ReactNode][] = [
  ["How does it know what I drank?", "A level sensor inside the bottle measures the water. Every drop in level is logged as drinking, and a rise is logged as a refill."],
  ["Can I put hot drinks in it?", "Yes. The vacuum-insulated body keeps drinks hot for up to 12 hours or cold for up to 24."],
  ["How long does the battery last?", "Up to 14 days per charge with the magnetic USB-C cable."],
  ["Is it dishwasher safe?", "The steel body is. Hand-wash the smart lid."],
  [
    "What is the 30-day trial?",
    <>
      Use it for 30 days. If it isn&apos;t for you, start a return from your order and get a full refund. See the{" "}
      <Link href="/refunds" className="underline">
        refund policy
      </Link>
      .
    </>,
  ],
  [
    "When will it arrive?",
    <>
      We ship free across India. Delivery times and tracking are in the{" "}
      <Link href="/shipping" className="underline">
        shipping policy
      </Link>
      , and your shipping email has the courier&apos;s tracking link. You can also follow every order under My orders.
    </>,
  ],
];

export function Faq() {
  return (
    <section className={`${wrap} py-24`}>
      <h2 className={h2}>Questions</h2>
      <div className="mt-12 divide-y divide-border border-y border-border">
        {faqs.map(([q, a]) => (
          <details key={q} className="group py-5">
            <summary className="flex cursor-pointer list-none justify-between gap-4 text-lg font-medium">
              {q} <span className="text-muted transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-2xl text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className={`${wrap} py-24`}>
      <div className="rounded-card bg-accent px-8 py-20 text-center text-accent-fg">
        <h2 className={h2}>Drink more without thinking about it.</h2>
        <p className="mx-auto mt-4 max-w-md opacity-80">Free shipping across India and 30-day free returns on {brand.product}.</p>
        <Link href="/shop" className="btn mt-10 bg-accent-fg px-7 py-4 text-accent">
          Shop the bottle
        </Link>
      </div>
    </section>
  );
}
