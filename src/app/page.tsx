import { DaySection } from "@/components/DaySection";
import { SpecsSection } from "@/components/SpecsSection";
import { Teardown } from "@/components/Teardown";
import { Cta, Faq, Hero, Reviews, WhySipiq } from "@/components/landing";

export default function Home() {
  return (
    <>
      <Hero />
      <Teardown />
      <DaySection />
      <WhySipiq />
      <SpecsSection />
      <Reviews />
      <Faq />
      <Cta />
    </>
  );
}
