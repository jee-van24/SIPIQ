import { DaySection } from "@/components/DaySection";
import { SpecsSection } from "@/components/SpecsSection";
import { Teardown } from "@/components/Teardown";
import { Cta, Faq, Hero, Reviews, WhySipiq } from "@/components/landing";
import { PageTransition } from "@/components/Page";

export default function Home() {
  return (
    <PageTransition>
      <Hero />
      <Teardown />
      <DaySection />
      <WhySipiq />
      <SpecsSection />
      <Reviews />
      <Faq />
      <Cta />
    </PageTransition>
  );
}
