import { DaySection } from "@/components/DaySection";
import { SpecsSection } from "@/components/SpecsSection";
import { Teardown } from "@/components/Teardown";
import { Cta, Faq, Hero, HowItWorks, Reviews, WhySipiq } from "@/components/landing";

export default function Home() {
  return (
    <>
      <Hero />
      <Teardown />
      <DaySection />
      <WhySipiq />
      <HowItWorks />
      <SpecsSection />
      <Reviews />
      <Faq />
      <Cta />
    </>
  );
}
