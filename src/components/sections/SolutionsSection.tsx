import { Handshake, Megaphone, Store, Users } from "lucide-react";

const solutions = [
  {
    icon: Users,
    title: "Audience overlap matching",
    copy: "Find brands whose customers already look like yours — without competing for the same shelf.",
  },
  {
    icon: Handshake,
    title: "Partnership workflows",
    copy: "Shortlist, message, and negotiate inside one pipeline built for brand-to-brand collaboration.",
  },
  {
    icon: Megaphone,
    title: "Co-marketing campaigns",
    copy: "Plan joint drops, bundles, and content collaborations with clear ownership and timelines.",
  },
  {
    icon: Store,
    title: "Shared commerce growth",
    copy: "Track referral lift, conversion, and partnership ROI so every collaboration compounds.",
  },
];

export function SolutionsSection({ id = "solutions" }: { id?: string }) {
  return (
    <section id={id} className="section-y bg-[#eef1f4]">
      <div className="container-page">
        <div className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Solutions
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Built for brands that grow better together
          </h2>
          <p className="mt-3 text-muted-foreground">
            Whether you&apos;re a D2C label or a retail group, Bramsy turns cold outreach into
            qualified partnership opportunities.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {solutions.map(({ icon: Icon, title, copy }) => (
            <article
              key={title}
              className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
