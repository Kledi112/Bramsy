import { useId, useState } from "react";
import { Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Starter",
    description: "For emerging brands exploring partnerships",
    monthly: 49,
    yearly: 39,
    features: [
      "Brand profile & discovery",
      "10 match intros / month",
      "Basic shortlist",
      "Email messaging",
      "2 team seats",
    ],
    featured: false,
  },
  {
    name: "Growth",
    description: "For teams actively co-marketing",
    monthly: 129,
    yearly: 99,
    features: [
      "Everything in Starter",
      "Unlimited match browsing",
      "Campaign workspace",
      "Partnership pipeline",
      "Advanced analytics",
    ],
    featured: true,
  },
  {
    name: "Enterprise",
    description: "For multi-brand groups & agencies",
    monthly: 299,
    yearly: 239,
    features: [
      "Everything in Growth",
      "Custom integrations",
      "Priority matching",
      "Dedicated success manager",
      "Unlimited seats",
    ],
    featured: false,
  },
];

export function PricingSection({ id = "pricing" }: { id?: string }) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");
  const switchId = useId();

  return (
    <section id={id} className="section-y bg-[#eef1f4]">
      <div className="container-page text-center">
        <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
          Pricing
        </span>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Plans that grow with your partnerships
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Start matching complementary brands today. Upgrade when your pipeline needs more room.
        </p>

        <div className="mx-auto mt-8 mb-14 flex w-fit items-center gap-4 rounded-full border border-border bg-card px-4 py-2.5">
          <span
            className={cn(
              "text-sm transition-colors",
              billing === "monthly" ? "font-semibold text-foreground" : "text-muted-foreground",
            )}
          >
            Monthly
          </span>
          <button
            id={switchId}
            type="button"
            role="switch"
            aria-checked={billing === "yearly"}
            onClick={() => setBilling((b) => (b === "yearly" ? "monthly" : "yearly"))}
            className={cn(
              "relative h-6 w-11 rounded-full transition-colors",
              billing === "yearly" ? "bg-primary" : "bg-muted-foreground/40",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                billing === "yearly" && "translate-x-5",
              )}
            />
          </button>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-sm transition-colors",
                billing === "yearly" ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              Yearly
            </span>
            <span className="rounded-full bg-secondary/15 px-2 py-0.5 text-[10px] font-bold uppercase text-secondary">
              Save 20%
            </span>
          </div>
        </div>

        <div className="grid items-stretch gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "flex flex-col rounded-2xl border p-8 text-left transition-all",
                plan.featured
                  ? "z-10 scale-[1.02] border-transparent bg-foreground text-white shadow-2xl"
                  : "border-border bg-card",
              )}
            >
              <div className="mb-8">
                <h3 className="text-lg font-bold">{plan.name}</h3>
                <p
                  className={cn(
                    "text-sm",
                    plan.featured ? "text-white/65" : "text-muted-foreground",
                  )}
                >
                  {plan.description}
                </p>
              </div>

              <div className="mb-8 flex items-baseline gap-1">
                <span
                  className={cn(
                    "text-2xl font-medium",
                    plan.featured ? "text-white/65" : "text-muted-foreground",
                  )}
                >
                  $
                </span>
                <span className="text-5xl font-bold">
                  {billing === "monthly" ? plan.monthly : plan.yearly}
                </span>
                <span
                  className={cn(
                    "text-sm",
                    plan.featured ? "text-white/65" : "text-muted-foreground",
                  )}
                >
                  /mo
                </span>
              </div>

              <Link
                to="/signup"
                className={cn(
                  "mb-10 inline-flex h-12 w-full items-center justify-center rounded-full text-sm font-semibold transition-colors",
                  plan.featured
                    ? "bg-primary text-white hover:bg-[#058a80]"
                    : "border border-primary text-foreground hover:bg-primary/8",
                )}
              >
                Select plan
              </Link>

              <ul
                className={cn(
                  "space-y-3 border-t pt-8 text-sm",
                  plan.featured ? "border-white/15 text-white/85" : "border-border text-muted-foreground",
                )}
              >
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <Check className="size-4 shrink-0 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
