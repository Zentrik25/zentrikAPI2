import { LandingHeader } from "@/components/layout/landing-header";
import { LandingFooter } from "@/components/layout/landing-footer";
import { CtaSection } from "@/features/landing/components/cta-section";
import { FaqSection } from "@/features/landing/components/faq-section";
import { FeaturesSection } from "@/features/landing/components/features-section";
import { HeroSection } from "@/features/landing/components/hero-section";
import { HowItWorksSection } from "@/features/landing/components/how-it-works-section";
import { IntegrationsSection } from "@/features/landing/components/integrations-section";
import { LogoStrip } from "@/features/landing/components/logo-strip";
import { PositioningBlock } from "@/features/landing/components/positioning-block";
import { PricingSection } from "@/features/landing/components/pricing-section";
import { StatsBand } from "@/features/landing/components/stats-band";
import { TestimonialsSection } from "@/features/landing/components/testimonials-section";
import { UseCasesSection } from "@/features/landing/components/use-cases-section";

export default function HomePage() {
  return (
    <>
      <LandingHeader />
      <HeroSection />
      <LogoStrip />
      <StatsBand />
      <PositioningBlock />
      <FeaturesSection />
      <HowItWorksSection />
      <UseCasesSection />
      <IntegrationsSection />
      <TestimonialsSection />
      <PricingSection />
      <FaqSection />
      <CtaSection />
      <LandingFooter />
    </>
  );
}
