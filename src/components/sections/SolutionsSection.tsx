import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  BarChart3,
  Gift,
  Handshake,
  Megaphone,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  campaignFormats,
  campaignFormatsIntro,
  channelTouchpoints,
  outcomes,
  outcomesIntro,
  solutionsIntro,
  verifiedByBramsy,
} from "@/content/solutions";
import { cn } from "@/lib/utils";

const campaignIcons: Record<(typeof campaignFormats)[number]["id"], ReactNode> =
  {
    discovery: <Handshake className="size-6" />,
    bundles: <Package className="size-6" />,
    reactivation: <RefreshCw className="size-6" />,
    rewards: <Gift className="size-6" />,
    ecosystems: <Users className="size-6" />,
  };

const outcomeIcons: Record<(typeof outcomes)[number]["id"], ReactNode> = {
  channels: <Megaphone className="size-6" />,
  audience: <TrendingUp className="size-6" />,
  commerce: <ShoppingBag className="size-6" />,
  measure: <BarChart3 className="size-6" />,
};

const channelsOutcome = outcomes.find((outcome) => outcome.id === "channels")!;

type SolutionsSectionProps = {
  id?: string;
  variant?: "teaser" | "full";
};

export function SolutionsSection({
  id = "solutions",
  variant = "teaser",
}: SolutionsSectionProps) {
  const isFull = variant === "full";

  const teaserItems = campaignFormats.map((format) => ({
    title: format.title,
    description: format.description,
    icon: campaignIcons[format.id],
  }));

  return (
    <section id={id} className="section-y bg-[#eef1f4]">
      <div className="container-page">
        <div className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            {solutionsIntro.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {solutionsIntro.title}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {solutionsIntro.description}
          </p>
        </div>

        {isFull ? (
          <>
            <div className="mt-14 max-w-2xl">
              <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                {campaignFormatsIntro.title}
              </h3>
              <p className="mt-2 text-muted-foreground">
                {campaignFormatsIntro.description}
              </p>
            </div>

            <FeatureGrid
              className="mt-8"
              items={campaignFormats.map((format) => ({
                title: format.title,
                description: format.description,
                icon: campaignIcons[format.id],
              }))}
              columns={3}
            />

            <div className="mt-16 max-w-2xl md:mt-20">
              <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                {outcomesIntro.title}
              </h3>
              <p className="mt-2 text-muted-foreground">
                {outcomesIntro.description}
              </p>
            </div>

            <FeatureGrid
              className="mt-8"
              items={outcomes.map((outcome) => ({
                title: outcome.title,
                description: outcome.description,
                icon: outcomeIcons[outcome.id],
              }))}
              columns={2}
            />

            <VerifiedBanner className="mt-16 md:mt-20" />
          </>
        ) : (
          <>
            <p className="mt-10 max-w-2xl text-sm font-medium text-foreground/80">
              {campaignFormatsIntro.description}
            </p>

            <FeatureGrid className="mt-8" items={teaserItems} columns={3} />

            <ChannelsSpotlight className="mt-12 md:mt-14" />

            <div className="mt-10">
              <Link
                to="/solutions"
                className="text-sm font-semibold text-primary transition-colors hover:text-primary/80"
              >
                Explore all solutions
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function ChannelsSpotlight({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-border bg-background/80",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_right,_rgba(8,143,133,0.08),_transparent_70%)]"
      />
      <div className="relative grid gap-8 px-6 py-8 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-12">
        <div>
          <div className="flex items-center gap-3 text-primary">
            <Megaphone className="size-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              Activation
            </span>
          </div>
          <h3 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-[1.75rem]">
            {channelsOutcome.title}
          </h3>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[0.975rem]">
            {channelsOutcome.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 border-t border-border/80 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          {[
            channelTouchpoints.filter((_, index) => index % 2 === 0),
            channelTouchpoints.filter((_, index) => index % 2 === 1),
          ].map((column, columnIndex) => (
            <ul key={columnIndex} className="flex flex-col gap-3">
              {column.map((touchpoint) => (
                <li
                  key={touchpoint}
                  className="flex gap-2 text-sm font-medium leading-snug text-foreground/85"
                >
                  <span aria-hidden className="shrink-0 text-primary/70">
                    ›
                  </span>
                  <span>{touchpoint}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

function VerifiedBanner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border border-border bg-background/70 px-6 py-6 sm:flex-row sm:items-start sm:gap-5 sm:px-8 sm:py-8",
        className,
      )}
    >
      <span className="shrink-0 text-primary">
        <BadgeCheck className="size-7" />
      </span>
      <div className="max-w-2xl">
        <h3 className="font-display text-xl font-bold tracking-tight">
          {verifiedByBramsy.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[0.975rem]">
          {verifiedByBramsy.description}
        </p>
      </div>
    </div>
  );
}

function FeatureGrid({
  items,
  columns,
  className,
}: {
  items: { title: string; description: string; icon: ReactNode }[];
  columns: 2 | 3;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative z-10 grid grid-cols-1 md:grid-cols-2",
        columns === 3 && "lg:grid-cols-3",
        className,
      )}
    >
      {items.map((item, index) => (
        <Feature
          key={item.title}
          {...item}
          index={index}
          columns={columns}
          total={items.length}
        />
      ))}
    </div>
  );
}

function Feature({
  title,
  description,
  icon,
  index,
  columns,
  total,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  index: number;
  columns: 2 | 3;
  total: number;
}) {
  const isTopRow = index < columns;
  const hasMultipleRows = total > columns;

  return (
    <div
      className={cn(
        "group/feature relative flex flex-col py-5 lg:border-r lg:border-border lg:py-10",
        index % columns === 0 && "lg:border-l lg:border-border",
        isTopRow && hasMultipleRows && "lg:border-b lg:border-border",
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
      <p className="relative z-10 max-w-sm px-8 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
