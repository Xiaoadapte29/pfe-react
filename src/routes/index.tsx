import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { HeroSlider } from "@/components/site/HeroSlider";
import { AboutSection } from "@/components/site/AboutSection";
import { ServicesSection } from "@/components/site/ServicesSection";
import { StatsSection } from "@/components/site/StatsSection";
import { HowItWorks } from "@/components/site/HowItWorks";
import { AidantsSection } from "@/components/site/AidantsSection";
import { TestimonialsSection } from "@/components/site/TestimonialsSection";
import { CTASection } from "@/components/site/CTASection";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "AMANAH — Assistance à domicile au Maroc" },
      {
        name: "description",
        content:
          "AMANAH connecte les bénéficiaires avec des aidants de proximité et permet aux familles de suivre les interventions à distance.",
      },
    ],
  }),
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <HeroSlider />
        <AboutSection />
        <ServicesSection />
        <StatsSection />
        <HowItWorks />
        <AidantsSection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <SiteFooter />
    </div>
  );
}
