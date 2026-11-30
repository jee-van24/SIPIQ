import Link from "next/link";
import { BottleSvg } from "./BottleSvg";
import { brand } from "@/lib/brand";
import { getProduct, formatPrice } from "@/lib/products";

const wrap = "mx-auto max-w-6xl px-6";
const h2 = "text-3xl font-bold tracking-tight md:text-4xl";
const bottle = getProduct("hydra-one")!;

export function Hero() {
  return (
    <section className={`${wrap} grid items-center gap-12 py-20 md:grid-cols-2`}>
      <div className="space-y-6">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">{brand.product}</p>
        <h1 className="text-5xl font-bold tracking-tight md:text-6xl">Hot or cold. Always counted.</h1>
        <p className="max-w-md text-lg text-muted">{brand.tagline}</p>
        <div className="flex gap-3">
          <Link href={`/shop/${bottle.slug}`} className="rounded-full bg-accent px-6 py-3 font-medium text-accent-fg">
            Buy now · {formatPrice(bottle.price)}
          </Link>
          <Link href="#demo" className="rounded-full border border-border px-6 py-3 font-medium">
            Try the screen
          </Link>
        </div>
      </div>
      <BottleSvg level={0.65} screen="65%" className="mx-auto h-[420px]" />
    </section>
  );
}

const features = [
  { title: "Hot & cold insulation", body: "Double-wall vacuum steel keeps drinks cold for 24 hours or hot for 12." },
  { title: "Smart level sensor", body: "A sensor in the lid measures exactly how much is left in the bottle." },
  { title: "Refill-aware tracking", body: "Top up as often as you like. Only what you actually drink counts toward your goal." },
  { title: "Touchscreen goals", body: "Set 2.5 L, 3 L, 4 L or any custom target and watch live progress on the lid." },
];

export function Features() {
  return (
    <section id="features" className={`${wrap} py-20`}>
      <h2 className={h2}>A flask and a coach in one bottle.</h2>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <div key={f.title} className="rounded-card border border-border p-6">
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const steps = [
  ["Set your goal", "Tap the lid and choose your daily intake."],
  ["Drink as usual", "The sensor logs every sip, and refills are handled automatically."],
  ["Hit 100%", "The progress bar fills up through the day and celebrates when you're done."],
];

export function HowItWorks() {
  return (
    <section className={`${wrap} py-20`}>
      <h2 className={h2}>How it works</h2>
      <ol className="mt-10 grid gap-6 md:grid-cols-3">
        {steps.map(([title, body], i) => (
          <li key={title} className="space-y-2">
            <span className="text-4xl font-bold text-accent">0{i + 1}</span>
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-muted">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Specs() {
  return (
    <section className={`${wrap} py-20`}>
      <h2 className={h2}>Specs</h2>
      <dl className="mt-10 divide-y divide-border border-y border-border">
        {[["Capacity", bottle.sizes!.map((s) => s.label).join(" / ")], ...bottle.specs].map(([k, v]) => (
          <div key={k} className="grid gap-2 py-4 sm:grid-cols-3">
            <dt className="text-muted">{k}</dt>
            <dd className="sm:col-span-2">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Placeholder: replace with real customer reviews before launch.
const reviews = [
  ["I finally drink 3 litres a day without thinking about it.", "A.K., runner"],
  ["Coffee is still hot at lunch, and water is still cold at the gym.", "M.R., commuter"],
  ["Refilling doesn't mess up the count, which is what sold me.", "S.P., designer"],
];

export function Reviews() {
  return (
    <section className={`${wrap} py-20`}>
      <h2 className={h2}>What testers say</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {reviews.map(([quote, who]) => (
          <figure key={who} className="rounded-card bg-surface p-6">
            <blockquote>“{quote}”</blockquote>
            <figcaption className="mt-4 text-sm text-muted">{who}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  ["How does it know what I drank?", "A level sensor in the lid measures the water in the bottle. Every drop in level is logged as drinking, and a rise is logged as a refill."],
  ["Can I put hot drinks in it?", "Yes. The vacuum-insulated body keeps drinks hot for up to 12 hours or cold for up to 24."],
  ["How long does the battery last?", "Up to 14 days per charge with the magnetic USB-C cable."],
  ["Is it dishwasher safe?", "The steel body is. Hand-wash the smart lid."],
];

export function Faq() {
  return (
    <section className={`${wrap} py-20`}>
      <h2 className={h2}>FAQ</h2>
      <div className="mt-10 divide-y divide-border border-y border-border">
        {faqs.map(([q, a]) => (
          <details key={q} className="group py-4">
            <summary className="cursor-pointer list-none font-medium">
              {q} <span className="float-right text-muted group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className={`${wrap} py-20`}>
      <div className="rounded-card bg-fg px-8 py-16 text-center text-bg">
        <h2 className={h2}>Make hydration effortless.</h2>
        <p className="mx-auto mt-4 max-w-md opacity-70">Free shipping and a 30-day trial on {brand.product}.</p>
        <Link href="/shop" className="mt-8 inline-block rounded-full bg-accent px-6 py-3 font-medium text-accent-fg">
          Shop now
        </Link>
      </div>
    </section>
  );
}
