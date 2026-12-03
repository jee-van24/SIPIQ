import { DaySection } from "@/components/DaySection";
import { SpecsSection } from "@/components/SpecsSection";
import { Teardown } from "@/components/Teardown";
import { Cta, Faq, Hero, Reviews, Stores, WhySipiq } from "@/components/landing";
import { Caustics } from "@/components/Caustics";
import { PageTransition } from "@/components/Page";

export default function Home() {
  return (
    <PageTransition>
      <Caustics />
      <Hero />
      <Teardown />
      <DaySection />
      <WhySipiq />
      <SpecsSection />
      <Reviews />
      <Stores />
      <Faq />
      <Cta />
    </PageTransition>
  );
}
