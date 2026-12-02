import Link from "next/link";
import type { ReactNode } from "react";
import { ColorwayPicker } from "./ColorwayPicker";
import { HeroHeadline } from "./HeroHeadline";
import { Reveal } from "./Reveal";
import { HeroScene, SizesScene } from "./three";
import { brand } from "@/lib/brand";
import { formatPrice } from "@/lib/products";
import { getProduct } from "@/lib/shopify";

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
              className="inline-block rounded-full bg-accent px-7 py-4 font-medium text-accent-fg"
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
            <Link href="/shop/sipiq" className="inline-block rounded-full bg-accent px-7 py-4 font-medium text-accent-fg">
              Choose your size
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// Placeholder: replace with real customer reviews before launch.
const reviews = [
  // Each quote links to the spec in "The details" that explains it.
  ["I finally drink 3 litres a day without thinking about it.", "A.K., runs before work", "display", "How the goal works"],
  ["Coffee is still hot at lunch, and water is still cold at the gym.", "M.R., commutes by bike", "insulation", "Why it stays hot"],
  ["Refilling doesn't mess up the count, which is what sold me.", "S.P., product designer", "sensor", "How refills are told apart"],
];

export function Reviews() {
  return (
    <section className={`${wrap} py-24`}>
      <h2 className={h2}>From early testers</h2>
      <div className="mt-12 grid gap-10 md:grid-cols-3">
        {reviews.map(([quote, who, part, link]) => (
          <figure key={who}>
            <blockquote className="font-display text-2xl leading-snug">“{quote}”</blockquote>
            <figcaption className="mt-4 text-sm text-muted">{who}</figcaption>
            <a href={`#spec-${part}`} className="mt-3 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline">
              {link} →
            </a>
          </figure>
        ))}
      </div>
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
      , and every order email links to live tracking.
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
        <Link href="/shop" className="mt-10 inline-block rounded-full bg-accent-fg px-7 py-4 font-medium text-accent">
          Shop the bottle
        </Link>
      </div>
    </section>
  );
}
