import { Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const FREE_INCLUDES = [
  "Brand profile creation",
  "AI powered partnership discovery",
  "Access to complementary brand opportunities",
  "Eligibility for Bramsy Verified",
];

const PARTNERSHIP_TYPES = [
  {
    name: "Marketing partnerships",
    price: "From €99",
    detail: "Email, content, promotions, giveaways and social campaigns.",
  },
  {
    name: "Commerce partnerships",
    price: "From €299",
    detail: "Bundles, cross selling, referrals and shared customer offers.",
  },
  {
    name: "Strategic partnerships",
    price: "Custom",
    detail: "Large-scale collaborations and long-term brand partnerships.",
  },
];

export function PricingSection({ id = "pricing" }: { id?: string }) {
  return (
    <section id={id} className="section-y bg-[#eef1f4]">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Pricing
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Grow through partnerships. Pay when it works.
          </h2>
          <p className="mt-3 text-muted-foreground">
            No upfront costs. No long term commitments. You only pay when Bramsy
            helps you create a qualified partnership opportunity.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl items-stretch gap-4 md:grid-cols-2">
          <article className="flex flex-col rounded-2xl border border-border bg-card p-8 text-left shadow-[var(--shadow-card)]">
            <h3 className="font-display text-xl font-bold tracking-tight">
              Free to join
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Create your brand profile and become part of the Bramsy ecosystem.
            </p>

            <p className="mt-6 font-display text-4xl font-bold tracking-tight">
              €0
            </p>
            <p className="mt-1 text-sm text-muted-foreground">No subscription</p>

            <ul className="mt-8 flex-1 space-y-3 border-t border-border pt-8 text-sm text-muted-foreground">
              {FREE_INCLUDES.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link to="/signup" className="btn-primary mt-10 w-full">
              Join free
            </Link>
          </article>

          <article
            className={cn(
              "flex flex-col rounded-2xl border border-transparent bg-foreground p-8 text-left text-white shadow-2xl",
            )}
          >
            <h3 className="font-display text-xl font-bold tracking-tight">
              Successful partnership fee
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/65">
              Pay only when a partnership is activated. Pricing is based on the
              value and scope of the collaboration.
            </p>

            <ul className="mt-8 flex-1 space-y-5 border-t border-white/15 pt-8">
              {PARTNERSHIP_TYPES.map((type) => (
                <li key={type.name}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold">{type.name}</p>
                    <p className="shrink-0 text-sm font-semibold text-primary">
                      {type.price}
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-white/60">
                    {type.detail}
                  </p>
                </li>
              ))}
            </ul>

            <Link
              to="/contact"
              className="mt-10 inline-flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-white transition-colors hover:bg-[#058a80]"
            >
              Get started
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
