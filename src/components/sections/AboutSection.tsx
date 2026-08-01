const values = [
  {
    title: "Complementary by design",
    copy: "We score brands on fit — audience, category adjacency, and commerce potential — not vanity metrics.",
  },
  {
    title: "Partnerships with purpose",
    copy: "Every intro is meant to unlock real shared growth: co-sell, co-market, and expand reach together.",
  },
  {
    title: "Operators, not noise",
    copy: "Bramsy replaces endless LinkedIn cold pitches with a structured marketplace for brand alliances.",
  },
];

export function AboutSection({ id = "about" }: { id?: string }) {
  return (
    <section id={id} className="section-y bg-background">
      <div className="container-page grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            About
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Cross-marketing that feels like a product, not a spreadsheet
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Bramsy helps brands identify complementary partners, open meaningful conversations,
            and unlock shared commerce growth — from first match to live campaign.
          </p>
        </div>

        <div className="space-y-4">
          {values.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-card px-5 py-4 shadow-[var(--shadow-card)]"
            >
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{item.copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
