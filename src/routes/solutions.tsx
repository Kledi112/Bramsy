import { createFileRoute } from "@tanstack/react-router";
import { SolutionsSection } from "@/components/sections/SolutionsSection";

export const Route = createFileRoute("/solutions")({
  component: SolutionsPage,
});

function SolutionsPage() {
  return (
    <div className="pt-6">
      <SolutionsSection variant="full" />
    </div>
  );
}
