import ScrollRevealContentA, {
  type ItemContent,
} from "@/components/ui/scroll-reveal-content-a";

const steps: ItemContent[] = [
  {
    title: "Create your brand profile",
    description:
      "Once you register, Bramsy learns about your brand.\nWe analyze your products, audience, positioning, values, markets and growth goals to understand where your strongest partnership opportunities may be.",
  },
  {
    title: "Discover complementary brands",
    description:
      "Bramsy identifies brands that complement your business, not competitors.\nWe look at audience compatibility, product fit, positioning, markets and growth potential to find brands that could create value together.",
  },
  {
    title: "Get curated partnership opportunities",
    description:
      "Bramsy’s AI analyzes potential matches and identifies promising partnership opportunities.\nEvery opportunity is reviewed by our partnership team for brand fit, audience alignment, category compatibility and partnership potential.\nYou receive curated opportunities, not random matches.",
  },
  {
    title: "Choose how you want to grow together",
    description:
      "Choose the partnership journey that fits your goal, from partner discovery and introduction to bundles, customer reactivation, rewards and curated growth ecosystems.\nChoose your partnership scale, from two or three brands to larger 5–8 brand ecosystems.",
  },
  {
    title: "Activate and measure",
    description:
      "Bring the partnership to life through the channels that fit your campaign.\nSet up the activities, assets and tracking in your shared workspace, then measure clicks, visits, scans, conversions and other campaign activity.",
  },
];

export function HowItWorksSection({ id = "how-it-works" }: { id?: string }) {
  return (
    <section id={id} className="bg-background pb-20 md:pb-28">
      <div className="container-page section-y !pb-0">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            How it works
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            From profile to partnership in five steps
          </h2>
          <p className="mt-3 text-muted-foreground">
            Bramsy guides you from brand understanding to measurable shared
            growth — with expert review at every critical step.
          </p>
        </div>
      </div>

      <ScrollRevealContentA items={steps} className="mt-4 md:mt-6" />
    </section>
  );
}
