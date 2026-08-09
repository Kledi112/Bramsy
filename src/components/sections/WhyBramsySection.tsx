import type { ReactNode } from "react";
import {
  BadgeCheck,
  BarChart3,
  EyeOff,
  Handshake,
  Lock,
  Scale,
  Shield,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const principles: {
  title: string;
  description: string;
  icon: ReactNode;
}[] = [
  {
    title: "Complementary, never competing",
    description:
      "Bramsy connects brands with complementary businesses, not direct competitors. Every opportunity is evaluated for audience fit, product complementarity, brand positioning and partnership potential.",
    icon: <Handshake className="size-6" />,
  },
  {
    title: "Your customer base stays yours",
    description:
      "Your customers remain your customers. Bramsy does not transfer or expose your customer relationships to partner brands.",
    icon: <Shield className="size-6" />,
  },
  {
    title: "No customer contact data exchange",
    description:
      "Partners never receive each other's customer contact information, and Bramsy does not access or sell customer contact data. Partnerships are activated through controlled channels and shared campaign experiences.",
    icon: <Lock className="size-6" />,
  },
  {
    title: "Mutual control before launch",
    description:
      "Both brands stay in control of the partnership. Campaign setup, activation channels and campaign materials can be reviewed and approved by the participating brands before going live.",
    icon: <Scale className="size-6" />,
  },
  {
    title: "Verified brands, stronger trust",
    description:
      "Connect your commerce platform to Bramsy through a secure integration to verify your business, earn the Verified by Bramsy badge and unlock verified commerce metrics such as conversions and sales.",
    icon: <BadgeCheck className="size-6" />,
  },
  {
    title: "Expert reviewed opportunities",
    description:
      "AI helps identify promising partnerships, but opportunities are reviewed by Bramsy experts before they are presented. Brand fit, audience alignment, category compatibility and partnership potential are evaluated before a recommendation reaches you.",
    icon: <UserCheck className="size-6" />,
  },
  {
    title: "Identities protected until agreement",
    description:
      "When discovering opportunities, brand identities can remain hidden until both sides agree to connect. You see the partnership opportunity first, without exposing the brand before mutual interest is established.",
    icon: <EyeOff className="size-6" />,
  },
  {
    title: "Measurable without giving up control",
    description: "Connect your commerce platform to Bramsy through a secure integration. Bramsy measures general campaign and commerce performance data, such as clicks, visits, conversions and sales, without accessing or exchanging individual customer data.",
    icon: <BarChart3 className="size-6" />,
  },
];

export function WhyBramsySection({ id = "why-bramsy" }: { id?: string }) {
  return (
    <section id={id} className="section-y bg-[#eef1f4]">
      <div className="container-page">
        <div className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Why Bramsy
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Partnerships built for shared growth, without giving up control.
          </h2>
        </div>

        <div className="relative z-10 mt-12 grid grid-cols-1 md:grid-cols-2 md:mt-14">
          {principles.map((principle, index) => (
            <Principle
              key={principle.title}
              {...principle}
              index={index}
              total={principles.length}
            />
          ))}
        </div>

        <p className="mx-auto mt-14 max-w-2xl text-center font-display text-xl font-bold tracking-tight text-foreground sm:mt-16 sm:text-2xl">
Brands don't exchange customer data. They create opportunities to reach relevant audiences.        </p>
      </div>
    </section>
  );
}

function Principle({
  title,
  description,
  icon,
  index,
  total,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  index: number;
  total: number;
}) {
  const columns = 2;
  const isTopRow = index < columns;
  const hasMultipleRows = total > columns;
  const isLastRow = index >= total - columns;

  return (
    <div
      className={cn(
        "group/feature relative flex flex-col py-5 lg:border-r lg:border-border lg:py-10",
        index % columns === 0 && "lg:border-l lg:border-border",
        !isLastRow && hasMultipleRows && "lg:border-b lg:border-border",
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
      <p className="relative z-10 max-w-md px-8 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
