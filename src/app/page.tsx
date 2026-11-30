import { HydrationDemo } from "@/components/HydrationDemo";
import { Cta, Faq, Features, Hero, HowItWorks, Reviews, Specs } from "@/components/landing";

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <section id="demo" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Try the touchscreen</h2>
        <p className="mt-2 mb-10 text-muted">
          Set a goal, take sips, refill. Your progress only counts what you drink.
        </p>
        <HydrationDemo />
      </section>
      <HowItWorks />
      <Specs />
      <Reviews />
      <Faq />
      <Cta />
    </>
  );
}
