import Link from "next/link";
import { ColorwayPicker } from "./ColorwayPicker";
import { Reveal } from "./Reveal";
import { HeroScene, SizesScene } from "./three";
import { brand } from "@/lib/brand";
import { getProduct, formatPrice } from "@/lib/products";

const wrap = "mx-auto max-w-6xl px-6";
const h2 = "font-display text-4xl font-bold tracking-tight md:text-6xl";
const bottle = getProduct("sipiq")!;

export function Hero() {
  return (
    <section className="relative h-[calc(100svh-4rem)] min-h-[640px] overflow-hidden">
      <HeroScene />

      {/* Words split around the bottle; the overlay ignores the pointer so the 3D scene stays interactive. */}
      <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between px-6 pt-[14vh] pb-10 md:px-12">
        <h1 className="flex flex-col font-display text-[clamp(2.75rem,4.9vw,6.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] whitespace-nowrap md:grid md:grid-cols-[1fr_20vw_1fr]">
          <span className="motion-safe:animate-split-left md:text-right">Every sip,</span>
          <span className="motion-safe:animate-split-right md:col-start-3">accounted for.</span>
        </h1>

        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="pointer-events-auto max-w-sm space-y-5">
            <p className="text-lg">
              {brand.product} keeps drinks hot for 12 hours or cold for 24, and counts every sip toward the goal you set on the lid.
            </p>
            <Link
              href={`/shop/${bottle.slug}`}
              data-magnetic
              className="inline-block rounded-full bg-accent px-7 py-4 font-medium text-accent-fg"
            >
              Buy {brand.product}, {formatPrice(bottle.price)}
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
  ["Goes where you go", "Leak-proof lid, a carry loop, and sizes that fit a cup holder, a bike cage or a gym bag."],
  ["Charge twice a month", "Up to 14 days on a charge. Snap on the magnetic USB-C cable and you're set."],
];

export function WhySipiq() {
  return (
    <section id="why" className={`${wrap} py-24`}>
      <h2 className={h2}>Built for how you live.</h2>
      <div className="mt-14 grid items-center gap-14 md:grid-cols-2">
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
            {bottle.sizes!.map((s) => (
              <li key={s.label}>
                <p className="font-semibold">{s.label}</p>
                <p className="text-sm text-muted">{formatPrice(bottle.price + s.extra)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <Link href={`/shop/${bottle.slug}`} data-magnetic className="inline-block rounded-full bg-accent px-7 py-4 font-medium text-accent-fg">
              Choose your size
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const steps = [
  ["Set your goal", "Tap the lid and choose how much you want to drink today."],
  ["Drink as usual", "The sensor logs every sip. Refills are handled on their own."],
  ["Hit 100%", "The bar on the lid fills through the day and turns green when you're done."],
];

export function HowItWorks() {
  return (
    <section className={`${wrap} py-24`}>
      <h2 className={h2}>How it works</h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-3">
        {steps.map(([title, body], i) => (
          <li key={title} className="border-t border-border pt-6">
            <span className="font-display text-6xl font-bold text-accent">{i + 1}</span>
            <h3 className="mt-4 text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-muted">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Placeholder: replace with real customer reviews before launch.
const reviews = [
  ["I finally drink 3 litres a day without thinking about it.", "A.K., runs before work"],
  ["Coffee is still hot at lunch, and water is still cold at the gym.", "M.R., commutes by bike"],
  ["Refilling doesn't mess up the count, which is what sold me.", "S.P., product designer"],
];

export function Reviews() {
  return (
    <section className={`${wrap} py-24`}>
      <h2 className={h2}>From early testers</h2>
      <div className="mt-12 grid gap-10 md:grid-cols-3">
        {reviews.map(([quote, who]) => (
          <figure key={who}>
            <blockquote className="font-display text-2xl leading-snug">“{quote}”</blockquote>
            <figcaption className="mt-4 text-sm text-muted">{who}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  ["How does it know what I drank?", "A level sensor inside the bottle measures the water. Every drop in level is logged as drinking, and a rise is logged as a refill."],
  ["Can I put hot drinks in it?", "Yes. The vacuum-insulated body keeps drinks hot for up to 12 hours or cold for up to 24."],
  ["How long does the battery last?", "Up to 14 days per charge with the magnetic USB-C cable."],
  ["Is it dishwasher safe?", "The steel body is. Hand-wash the smart lid."],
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
        <p className="mx-auto mt-4 max-w-md opacity-80">Free shipping and a 30-day trial on {brand.product}.</p>
        <Link href="/shop" data-magnetic className="mt-10 inline-block rounded-full bg-accent-fg px-7 py-4 font-medium text-accent">
          Shop the bottle
        </Link>
      </div>
    </section>
  );
}
