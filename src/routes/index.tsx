import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/Hero";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { SolutionsSection } from "@/components/sections/SolutionsSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { ContactSection } from "@/components/sections/ContactSection";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorksSection />
      <SolutionsSection />
      <AboutSection />
      <PricingSection />
      <ContactSection />
    </>
  );
}
