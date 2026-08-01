import { Link2, Search, Rocket } from "lucide-react";
import { motion } from "motion/react";

const steps = [
  {
    number: "01",
    icon: Link2,
    title: "Build your brand profile",
    copy: "Share your audience, category, and growth goals so Bramsy understands who you are and who you should meet.",
  },
  {
    number: "02",
    icon: Search,
    title: "Discover complementary matches",
    copy: "Our matching engine surfaces high-fit brands with overlapping shoppers and non-competing products.",
  },
  {
    number: "03",
    icon: Rocket,
    title: "Launch shared commerce",
    copy: "Move from intro to campaign with messaging, shortlists, and partnership pipelines in one place.",
  },
];

export function HowItWorksSection({ id = "how-it-works" }: { id?: string }) {
  return (
    <section id={id} className="section-y bg-background">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            How it works
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            From profile to partnership in three steps
          </h2>
          <p className="mt-3 text-muted-foreground">
            Bramsy keeps cross-marketing simple so your team spends time on deals,
            not discovery.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {steps.map(({ number, icon: Icon, title, copy }, index) => (
            <motion.article
              key={number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="relative rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
            >
              <span className="absolute top-6 right-6 font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                {number}
              </span>
              <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
