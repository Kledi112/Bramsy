import type { ReactNode } from "react";
import {
  BadgeCheck,
  BarChart3,
  Gift,
  Megaphone,
  Share2,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";

const solutions = [
  {
    title: "Co-marketing campaigns",
    description:
      "Create joint campaigns with complementary brands and reach new audiences through email, content, shared influencers, promotions and social.",
    icon: <Megaphone className="size-6" />,
  },
  {
    title: "Commerce partnerships",
    description:
      "Launch bundles, cross-selling, partner offers and referral programs while keeping customer ownership protected.",
    icon: <ShoppingBag className="size-6" />,
  },
  {
    title: "Customer rewards",
    description:
      "Increase engagement and retention through shared rewards and loyalty opportunities that attract new audiences.",
    icon: <Gift className="size-6" />,
  },
  {
    title: "Partner distribution",
    description:
      "Distribute offers, samples, flyers and QR campaigns through partner channels while keeping customer relationships protected.",
    icon: <Share2 className="size-6" />,
  },
  {
    title: "Partnership insights",
    description:
      "Track engagement, clicks, conversions and campaign performance to scale the partnerships that create the most value.",
    icon: <BarChart3 className="size-6" />,
  },
  {
    title: "Verified by Bramsy",
    description:
      "Build trust before the first conversation. Connect your commerce platform to verify your business and earn the Verified by Bramsy badge for higher credibility and stronger partnership opportunities.",
    icon: <BadgeCheck className="size-6" />,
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
            Partnership solutions that unlock shared growth
          </h2>
          <p className="mt-3 text-muted-foreground">
            From co-marketing to commerce and distribution — collaborate across
            channels while keeping customer relationships protected.
          </p>
        </div>

        <div className="relative z-10 mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {solutions.map((solution, index) => (
            <Feature key={solution.title} {...solution} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Feature({
  title,
  description,
  icon,
  index,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  index: number;
}) {
  const isTopRow = index < 3;

  return (
    <div
      className={cn(
        "group/feature relative flex flex-col py-5 lg:py-10 lg:border-r lg:border-border",
        index % 3 === 0 && "lg:border-l lg:border-border",
        isTopRow && "lg:border-b lg:border-border",
      )}
    >
      {isTopRow ? (
        <div className="pointer-events-none absolute inset-0 h-full w-full bg-gradient-to-t from-muted to-transparent opacity-0 transition duration-200 group-hover/feature:opacity-100" />
      ) : (
        <div className="pointer-events-none absolute inset-0 h-full w-full bg-gradient-to-b from-muted to-transparent opacity-0 transition duration-200 group-hover/feature:opacity-100" />
      )}
      <div className="relative z-10 mb-2 flex items-center gap-3 px-8 lg:mb-0 lg:block">
        <div className="shrink-0 text-muted-foreground lg:mb-4">{icon}</div>
        <div className="relative text-lg font-bold lg:mb-2">
          <div className="absolute inset-y-0 left-0 hidden h-6 w-1 origin-center rounded-tr-full rounded-br-full bg-border transition-all duration-200 group-hover/feature:h-8 group-hover/feature:bg-primary lg:block lg:-ml-8" />
          <span className="inline-block text-foreground transition duration-200 group-hover/feature:translate-x-2">
            {title}
          </span>
        </div>
      </div>
      <p className="relative z-10 max-w-xs px-8 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
