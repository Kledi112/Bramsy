import { createFileRoute } from "@tanstack/react-router";
import { WhyBramsySection } from "@/components/sections/WhyBramsySection";

export const Route = createFileRoute("/why-bramsy")({
  component: WhyBramsyPage,
});

function WhyBramsyPage() {
  return (
    <div className="pt-6">
      <WhyBramsySection />
    </div>
  );
}
