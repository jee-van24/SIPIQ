import { DaySection } from "@/components/DaySection";
import { SpecsSection } from "@/components/SpecsSection";
import { Teardown } from "@/components/Teardown";
import { BuyBar, Cta, Faq, Hero, Reviews, SizePrices } from "@/components/landing";
import { Caustics } from "@/components/Caustics";
import { PageTransition } from "@/components/Page";

export default function Home() {
  return (
    <PageTransition>
      <Caustics />
      <Hero />
      <Teardown />
      <DaySection />
      <SpecsSection sizes={<SizePrices />} />
      <Reviews />
      <Faq />
      <Cta />
      <BuyBar />
    </PageTransition>
  );
}
