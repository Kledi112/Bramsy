import { createFileRoute } from "@tanstack/react-router";
import { PricingSection } from "@/components/sections/PricingSection";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
});

function PricingPage() {
  return (
    <div className="pt-6">
      <PricingSection />
    </div>
  );
}
