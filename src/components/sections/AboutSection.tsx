import { EcosystemDiagram } from "@/components/EcosystemDiagram";

const partnershipPillars = [
  "Similar customer segments and audience overlap",
  "Complementary products rather than competing offers",
  "Aligned brand positioning and customer value",
  "Comparable brand scale and market presence",
  "Opportunities to reach new audiences or locations",
];

export function AboutSection({ id = "about" }: { id?: string }) {
  return (
    <section id={id} className="section-y bg-background">
      <div className="container-page">
        <div className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            About us
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Built from years of marketing and research experience
          </h2>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-5 text-[0.975rem] leading-relaxed text-muted-foreground">
            <p>   
              Bramsy was created by a team with over 22 years of combined experience in marketing, consumer research and brand strategy.
            </p>
            <p>After years of studying how brands grow, compete and connect with customers, we saw how difficult sustainable customer growth can be. Brands invest heavily in advertising to reach new customers, but paid campaigns do not always deliver the right audience or the expected results.</p>
            <p>
              At the same time, complementary brands often have access to similar and highly relevant customer communities, yet there is no simple way to discover these opportunities and turn them into meaningful partnerships. Brands also struggle to find the right partners, coordinate collaborations across channels and understand whether those partnerships actually create value.
We saw an opportunity to change this. Instead of always paying to reach a new audience, brands can create value together with brands that already reach relevant customers.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Born from the idea of symbiosis growth
            </h3>
            <div className="mt-4 space-y-4 text-[0.975rem] leading-relaxed text-muted-foreground">
              <p>
                In nature, the strongest systems grow through collaboration.
                Different organisms create value together by complementing each
                other.
              </p>
              <p>
                Bramsy was created around the same principle: brands can grow
                faster when they connect with the right partners.
              </p>
              <p>
                We are building the first SaaS platform for cross marketing,
                helping brands discover and scale strategic partnerships with
                complementary businesses.
              </p>
            </div>
          </div>
        </div>

        {/* overflow-x-clip avoids the CSS quirk where overflow-x:hidden forces
            overflow-y:auto and breaks IntersectionObserver on iOS Safari */}
        <div className="mt-16 overflow-x-clip border-y border-border/80 py-10 md:mt-20 md:py-14">
          <EcosystemDiagram />
        </div>

        <div className="mt-16 grid items-start gap-12 lg:mt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <h3 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              The marketing science behind brand growth
            </h3>
            <div className="mt-4 space-y-4 text-[0.975rem] leading-relaxed text-muted-foreground">
              <p>
                Marketing research and business strategy literature show that
                cross marketing partnerships are most successful when brands are
                strategically aligned.
              </p>
              <p>
                The strongest collaborations happen between complementary brands
                that share similar audiences while offering different products or
                experiences.
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Successful partnerships are built around
            </h3>
            <ul className="mt-5 space-y-3">
              {partnershipPillars.map((item) => (
                <li key={item} className="flex gap-3 text-[0.975rem] leading-snug">
                  <span
                    aria-hidden
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary"
                  />
                  <span className="text-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
