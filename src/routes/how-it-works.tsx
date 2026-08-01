import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";

export const Route = createFileRoute("/how-it-works")({
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <div className="pt-6">
      <HowItWorksSection />
    </div>
  );
}
