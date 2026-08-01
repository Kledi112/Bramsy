import ScrollRevealContentA, {
  type ItemContent,
} from "@/components/ui/scroll-reveal-content-a";

const steps: ItemContent[] = [
  {
    title: "Create your brand profile",
    description:
      "Once you register, Bramsy learns about your brand.\nWe analyze your products, audience, positioning, values and growth goals to understand your brand and identify the partnership opportunities that can create real value.",
  },
  {
    title: "Discover complementary brands",
    description:
      "Bramsy identifies brands that complement your business, not competitors.\nWe look at audience compatibility, product fit, brand values and growth potential to find partnerships where both brands can benefit and grow together.",
  },
  {
    title: "Get expert reviewed partnership opportunities",
    description:
      "Bramsy’s AI analyzes potential brand relationships and identifies promising collaboration opportunities.\nBut every opportunity is carefully reviewed by our experts which evaluate brand fit, audience alignment, category compatibility and partnership potential to ensure every recommendation makes strategic sense.\nYou receive curated opportunities, not random matches.",
  },
  {
    title: "Create new growth opportunities",
    description:
      "Turn partnerships into measurable growth.\nCreate bundles, cross promotions, referral opportunities, customer rewards and commerce collaborations while keeping your customer relationships protected.",
  },
  {
    title: "Activate and measure results",
    description:
      "Turn partnership opportunities into real customer experiences across digital and offline channels, including email, websites, social media, flyers, promotions and other brand touchpoints.\nMonitor campaign performance with real time insights, including clicks, engagement, conversions and customer response.",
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
