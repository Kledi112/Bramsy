import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/Hero";
import { PageScrollProgressRail } from "@/components/PageScrollProgressRail";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { SolutionsSection } from "@/components/sections/SolutionsSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { WhyBramsySection } from "@/components/sections/WhyBramsySection";
import { PricingSection } from "@/components/sections/PricingSection";
import { ContactSection } from "@/components/sections/ContactSection";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    root.classList.add("scrollbar-hide");
    body.classList.add("scrollbar-hide");
    return () => {
      root.classList.remove("scrollbar-hide");
      body.classList.remove("scrollbar-hide");
    };
  }, []);

  return (
    <>
      <PageScrollProgressRail variant="fixed" />
      <Hero />
      <HowItWorksSection />
      <SolutionsSection />
      <AboutSection />
      <WhyBramsySection />
      <PricingSection />
      <ContactSection />
    </>
  );
}
