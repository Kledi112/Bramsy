import { ArrowRight, Eye, TrendingUp } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Flip this while iterating — replace with real data later */
export type DashboardPlaceholderState =
  | "no-business"
  | "no-partnerships"
  | "populated";

type DashboardHomeProps = {
  userName: string;
  /** Placeholder switcher for the three designed states */
  state?: DashboardPlaceholderState;
};

const PLACEHOLDER_PARTNERSHIPS: {
  name: string;
  initial: string;
  logo?: string;
  status: string;
  score: number;
  nextAction: string;
  verified: boolean;
}[] = [
  {
    name: "Natural Lab",
    initial: "N",
    logo: "/logos/natural-lab.png",
    status: "Live",
    score: 9,
    nextAction: "Review weekly report",
    verified: true,
  },
  {
    name: "Viva Collective",
    initial: "V",
    logo: "/logos/viva-collective.png",
    status: "Assets",
    score: 5,
    nextAction: "Upload campaign assets",
    verified: false,
  },
  {
    name: "Orbit Goods",
    initial: "O",
    logo: "/logos/orbit-goods.png",
    status: "Terms",
    score: 3,
    nextAction: "Send revised terms",
    verified: true,
  },
  {
    name: "Funkie",
    initial: "F",
    status: "Intro",
    score: 2,
    nextAction: "Schedule kickoff call",
    verified: false,
  },
];

const PLACEHOLDER_REQUESTS = [
  {
    category: "Clean beauty",
    match: 87,
    type: "Co-marketing",
    description: "Overlapping EU skincare audience",
    date: "20/07/2026",
    initial: "C",
  },
  {
    category: "Lifestyle",
    match: 43,
    type: "Commerce bundle",
    description: "Complementary retail fit",
    date: "19/07/2026",
    initial: "L",
  },
  {
    category: "F&B",
    match: 91,
    type: "Rewards collab",
    description: "Shared café audience",
    date: "17/07/2026",
    initial: "F",
  },
];

const SNAPSHOT_STATS = [
  { label: "Live campaigns", value: "2", delta: "1 launching", positive: true },
  { label: "Awaiting reply", value: "4", delta: "2 due soon", positive: true },
  { label: "Overall Total reach", value: "1.2M", delta: "+9%", positive: true },
  { label: "Overall Engagement rate", value: "4.8%", delta: "+0.6%", positive: true },
];
const FEATURED_MATCH = {
  id: "featured-wellness",
  category: "Wellness",
  match: 94,
  audience: "EU · women 25–40",
  fit: "Non-competing skincare + recovery brand with overlapping values",
  type: "Co-marketing",
};

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function scoreBarColor(score: number) {
  if (score >= 8) return "bg-primary";
  if (score >= 5) return "bg-secondary";
  return "bg-destructive";
}

function overviewSubtitle(needsReply: number, incoming: number) {
  const parts: string[] = [];
  if (needsReply > 0) {
    parts.push(
      `${needsReply} partnership${needsReply === 1 ? "" : "s"} need${needsReply === 1 ? "s" : ""} a reply`,
    );
  }
  if (incoming > 0) {
    parts.push(`${incoming} new request${incoming === 1 ? "" : "s"}`);
  }
  if (parts.length === 0) return "You're all caught up.";
  return parts.join(" · ");
}

export function DashboardHome({
  userName,
  state = "populated",
}: DashboardHomeProps) {
  const greeting = greetingForHour(new Date().getHours());
  const initials = initialsFromName(userName);

  if (state === "no-business") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <DashboardHeader
          greeting={greeting}
          userName={userName}
          initials={initials}
          subtitle="Set up your brand to start matching"
        />

        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            You haven&apos;t registered a business yet!
          </h2>
          <p className="text-base text-muted-foreground">
            Tell us more about your brand to unlock matches.
          </p>
          <button
            type="button"
            className="mt-2.5 rounded-full bg-secondary px-8 py-3 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
          >
            Complete business profile
          </button>
        </div>
      </div>
    );
  }

  const partnerships =
    state === "populated" ? PLACEHOLDER_PARTNERSHIPS.slice(0, 3) : [];
  const hasPartnerships = partnerships.length > 0;
  const needsReply = hasPartnerships ? 4 : 0;
  const incomingCount = PLACEHOLDER_REQUESTS.length;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <DashboardHeader
        greeting={greeting}
        userName={userName}
        initials={initials}
        subtitle={
          hasPartnerships
            ? overviewSubtitle(needsReply, incomingCount)
            : "Find your first complementary brand to partner with"
        }
      />

      <div className="grid min-h-0 flex-1 gap-4 grid-rows-2">
        <div className="flex min-h-0 flex-col">
          <div className="mb-3 grid shrink-0 gap-4 lg:grid-cols-[1.4fr_0.6fr] lg:gap-0">
            <div className="flex items-center justify-between gap-2 lg:border-r lg:border-black/10 lg:pr-6">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight">
                  Active Campaigns
                </h2>
                {hasPartnerships && (
                  <span className="text-xs font-semibold text-primary">
                    {partnerships.length}
                  </span>
                )}
              </div>
              {hasPartnerships && (
                <Link
                  to="/dashboard/active-campaigns"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              )}
            </div>
            <div className="lg:pl-6">
              <h2 className="text-lg font-bold tracking-tight">Analytics</h2>
            </div>
          </div>

          <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[1.4fr_0.6fr] lg:gap-0">
            <ActivePartnershipsCard partnerships={partnerships} />
            <SnapshotStrip />
          </div>
        </div>

        <div className="grid min-h-0 gap-4 lg:grid-cols-[1fr_1.15fr]">
          <FeaturedMatchCard />
          <IncomingRequestsCard />
        </div>
      </div>
    </div>
  );
}

function DashboardHeader({
  greeting,
  userName,
  initials,
  subtitle,
}: {
  greeting: string;
  userName: string;
  initials: string;
  subtitle: string;
}) {
  return (
    <header className="flex shrink-0 items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {greeting}, {userName}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary"
        aria-hidden
      >
        {initials}
      </div>
    </header>
  );
}

function VerifiedBadge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-3.5 shrink-0 text-primary", className)}
      aria-label="Verified"
      role="img"
    >
      <path
        fill="currentColor"
        d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
      />
      <path
        d="m9 12 2 2 4-4"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ActivePartnershipsCard({
  partnerships,
}: {
  partnerships: typeof PLACEHOLDER_PARTNERSHIPS;
}) {
  const empty = partnerships.length === 0;

  return (
    <section className="flex h-full min-h-0 flex-col border-black/10 max-lg:border-b max-lg:pb-4 lg:border-r lg:pr-6">
      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-muted-foreground">No active partnerships yet.</p>
          <Link
            to="/dashboard/find-a-partner"
            className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
          >
            Start a new partnership
          </Link>
        </div>
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col justify-center divide-y divide-black/10 rounded-lg bg-white px-3">
          {partnerships.map((partner) => (
            <li
              key={partner.name}
              className="flex min-h-0 flex-1 items-center gap-3 py-2.5"
            >
              {partner.logo ? (
                <img
                  src={partner.logo}
                  alt={`${partner.name} logo`}
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {partner.initial}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {partner.name}
                  </p>
                  {partner.verified && <VerifiedBadge />}
                  <span className="truncate text-xs text-muted-foreground">
                    · {partner.status}
                  </span>
                </div>
                <div className="mt-1.5 max-w-[11rem]">
                  <p className="mb-1 text-xs font-semibold text-muted-foreground">
                    Performance:
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          scoreBarColor(partner.score),
                        )}
                        style={{ width: `${(partner.score / 10) * 100}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                      {partner.score}/10
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="inline-flex max-w-[11rem] shrink-0 items-center gap-1 text-left text-sm font-semibold text-primary transition hover:underline sm:max-w-none"
              >
                <span className="truncate">{partner.nextAction}</span>
                <ArrowRight size={14} className="shrink-0 opacity-70" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SnapshotStrip() {
  return (
    <section className="h-full min-h-0 lg:pl-6">
      <div className="relative grid h-full min-h-0 grid-cols-2 grid-rows-2 rounded-lg bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-5 left-1/2 w-px -translate-x-1/2 bg-black/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-5 top-1/2 h-px -translate-y-1/2 bg-black/10"
        />
        {SNAPSHOT_STATS.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col items-center justify-center px-4 py-3 text-center"
          >
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <div className="mt-1 flex items-baseline justify-center gap-2">
              <span className="text-3xl font-bold tracking-tight text-foreground">
                {stat.value}
              </span>
              <span
                className={cn(
                  "text-sm font-semibold",
                  stat.positive ? "text-primary" : "text-secondary",
                )}
              >
                {stat.delta}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function IncomingRequestsCard() {
  return (
    <section className="flex h-full min-h-0 flex-col">
      <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold tracking-tight">Incoming Requests</h2>
          <span className="text-xs font-semibold text-secondary">
            {PLACEHOLDER_REQUESTS.length} new
          </span>
        </div>
        <Link
          to="/dashboard/incoming-requests"
          className="text-sm font-medium text-primary hover:underline"
        >
          View all
        </Link>
      </div>

      <ul className="flex min-h-0 flex-1 flex-col justify-center divide-y divide-black/10 rounded-lg bg-white px-3">
        {PLACEHOLDER_REQUESTS.map((request) => {
          const strongMatch = request.match >= 70;
          return (
            <li
              key={`${request.category}-${request.date}`}
              className="flex min-h-0 flex-1 items-center gap-3 py-2.5"
            >
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  strongMatch
                    ? "bg-primary/15 text-primary"
                    : "bg-black/5 text-muted-foreground",
                )}
                aria-hidden
              >
                {request.initial}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    [{request.category}]
                  </p>
                  <span
                    className={cn(
                      "text-xs font-bold tabular-nums",
                      strongMatch ? "text-primary" : "text-secondary",
                    )}
                  >
                    {request.match}%
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/70">
                    {request.type}
                  </span>
                  {" · "}
                  {request.description}
                </p>
              </div>

              <button
                type="button"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:underline"
              >
                Review
                <ArrowRight size={14} className="opacity-70" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function FeaturedMatchCard() {
  return (
    <section className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-[#cfece9] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5),inset_0_1px_2px_rgb(6_163_151_/_0.12)]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(6_163_151_/_0.28),transparent_55%)]"
        aria-hidden
      />

      <div className="relative flex flex-1 flex-col px-6 pb-5 pt-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            Suggested for you
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
            <TrendingUp size={12} />
            {FEATURED_MATCH.match}% match
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eceff3]/80 text-primary">
            <Eye size={18} strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-bold tracking-tight text-foreground">
              [{FEATURED_MATCH.category}] brand
            </h3>
            <p className="text-xs text-muted-foreground">
              {FEATURED_MATCH.audience} · {FEATURED_MATCH.type}
            </p>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {FEATURED_MATCH.fit}
        </p>
        <p className="mt-1 text-xs text-muted-foreground/80">
          Brand name stays hidden until both sides accept an intro.
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#058a80]"
          >
            Request intro
            <ArrowRight size={15} />
          </button>
          <Link
            to="/dashboard/find-a-partner"
            className="text-sm font-semibold text-secondary transition hover:opacity-80"
          >
            Browse new matches
          </Link>
        </div>
      </div>
    </section>
  );
}
