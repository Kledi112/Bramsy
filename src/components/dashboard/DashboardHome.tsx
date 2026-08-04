import { useState } from "react";
import {
  ArrowRight,
  Eye,
  Star,
  TrendingUp,
} from "lucide-react";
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

type ShortlistItem = {
  id: string;
  category: string;
  match: number;
  note: string;
};

const PLACEHOLDER_PARTNERSHIPS = [
  {
    name: "Natural Lab",
    initial: "N",
    status: "Live",
    score: 9,
    nextAction: "Review weekly report",
  },
  {
    name: "Viva Collective",
    initial: "V",
    status: "Assets",
    score: 5,
    nextAction: "Upload campaign assets",
  },
  {
    name: "Orbit Goods",
    initial: "O",
    status: "Terms",
    score: 3,
    nextAction: "Send revised terms",
  },
  {
    name: "Funkie",
    initial: "F",
    status: "Intro",
    score: 2,
    nextAction: "Schedule kickoff call",
  },
];

const PLACEHOLDER_REQUESTS = [
  {
    category: "Clean beauty",
    match: 87,
    description: "Co-marketing · overlapping EU skincare audience",
    date: "20/07/2026",
  },
  {
    category: "Lifestyle",
    match: 43,
    description: "Commerce bundle · complementary retail fit",
    date: "19/07/2026",
  },
  {
    category: "F&B",
    match: 91,
    description: "Rewards collab · shared café audience",
    date: "17/07/2026",
  },
];

const SNAPSHOT_STATS = [
  { label: "Live campaigns", value: "2", delta: "1 launching", positive: true },
  { label: "Awaiting reply", value: "4", delta: "2 due soon", positive: true },
  { label: "Total reach", value: "1.2M", delta: "+9%", positive: true },
  { label: "Engagement rate", value: "4.8%", delta: "+0.6%", positive: true },
];

const FEATURED_MATCH = {
  id: "featured-wellness",
  category: "Wellness",
  match: 94,
  audience: "EU · women 25–40",
  fit: "Non-competing skincare + recovery brand with overlapping values",
  type: "Co-marketing",
  note: "Co-marketing · recovery overlap",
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
  if (score >= 9) return "bg-primary";
  if (score >= 7) return "bg-secondary";
  return "bg-destructive";
}

export function DashboardHome({
  userName,
  state = "populated",
}: DashboardHomeProps) {
  const greeting = greetingForHour(new Date().getHours());
  const initials = initialsFromName(userName);
  const [shortlist, setShortlist] = useState<ShortlistItem[]>([]);

  const featuredShortlisted = shortlist.some(
    (item) => item.id === FEATURED_MATCH.id,
  );

  const toggleFeaturedShortlist = () => {
    setShortlist((current) => {
      if (current.some((item) => item.id === FEATURED_MATCH.id)) {
        return current.filter((item) => item.id !== FEATURED_MATCH.id);
      }
      return [
        {
          id: FEATURED_MATCH.id,
          category: FEATURED_MATCH.category,
          match: FEATURED_MATCH.match,
          note: FEATURED_MATCH.note,
        },
        ...current,
      ];
    });
  };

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
            className="mt-2.5 rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-[#058a80]"
          >
            Add Business
          </button>
        </div>
      </div>
    );
  }

  const partnerships =
    state === "populated" ? PLACEHOLDER_PARTNERSHIPS.slice(0, 3) : [];
  const hasPartnerships = partnerships.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <DashboardHeader
        greeting={greeting}
        userName={userName}
        initials={initials}
        subtitle="Here is an overview for today!"
      />

      <div className="grid min-h-0 flex-1 gap-4 grid-rows-2">
        <div className="grid min-h-0 gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <ActivePartnershipsCard partnerships={partnerships} />
          <SnapshotStrip />
        </div>

        <div
          className={cn(
            "grid min-h-0 gap-4",
            hasPartnerships
              ? "lg:grid-cols-[1.15fr_0.55fr_1.3fr]"
              : "lg:grid-cols-[minmax(280px,0.9fr)_1.1fr]",
          )}
        >
          <FeaturedMatchCard
            shortlisted={featuredShortlisted}
            onToggleShortlist={toggleFeaturedShortlist}
          />
          {hasPartnerships && <StartPartnershipCard />}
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

function ActivePartnershipsCard({
  partnerships,
}: {
  partnerships: typeof PLACEHOLDER_PARTNERSHIPS;
}) {
  const empty = partnerships.length === 0;

  return (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border border-border bg-card px-5 py-4 shadow-[var(--shadow-card)] sm:px-6">
      <div
        className={cn(
          "mb-3 flex items-center gap-2",
          empty ? "justify-center" : "justify-around",
        )}
      >
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold tracking-tight">Active Partnerships</h2>
          {!empty && (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              {partnerships.length}
            </span>
          )}
        </div>
      </div>

      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-muted-foreground">No active partnerships yet.</p>
          <button
            type="button"
            className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
          >
            Start a new partnership
          </button>
        </div>
      ) : (
        <ul className="flex min-h-0 flex-1 items-center justify-around overflow-x-auto px-2">
          {partnerships.map((partner) => (
            <li
              key={partner.name}
              className="flex min-w-[170px] shrink-0 gap-2.5 text-left"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {partner.initial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-primary">
                  {partner.name}
                </p>
                <div className="mt-[6%] space-y-2">
                  <p className="text-xs text-foreground">
                    Status:{" "}
                    <span className="font-semibold text-primary">
                      {partner.status}
                    </span>
                  </p>
                  <div className="w-full max-w-[140px]">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="text-xs text-foreground">Performance</span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {partner.score}/10
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          scoreBarColor(partner.score),
                        )}
                        style={{ width: `${(partner.score / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Next:{" "}
                    <span className="font-medium text-foreground">
                      {partner.nextAction}
                    </span>
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!empty && (
        <button
          type="button"
          className="mt-2 shrink-0 self-center text-sm font-medium text-primary hover:underline"
        >
          View all
        </button>
      )}
    </section>
  );
}

function StartPartnershipCard() {
  return (
    <section className="flex h-full min-h-0 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-5 text-center shadow-[var(--shadow-card)]">
      <p className="text-lg font-bold tracking-tight text-foreground">
        Find a new match
      </p>
      <p className="max-w-[14rem] text-xs text-muted-foreground">
        Discover complementary brands ready to co-market with you.
      </p>
      <button
        type="button"
        className="mt-1 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
      >
        Start a new partnership
      </button>
    </section>
  );
}

function SnapshotStrip() {
  return (
    <section className="grid h-full min-h-0 grid-cols-2 grid-rows-2 gap-3">
      {SNAPSHOT_STATS.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-4 py-3 text-center shadow-[var(--shadow-card)]"
        >
          <p className="text-sm text-muted-foreground">{stat.label}</p>
          <div className="mt-1.5 flex items-baseline justify-center gap-2">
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
    </section>
  );
}

function IncomingRequestsCard() {
  return (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <h2 className="text-lg font-bold tracking-tight">Incoming Requests</h2>
        <span className="rounded-full bg-secondary/15 px-2 py-0.5 text-[11px] font-semibold text-secondary">
          {PLACEHOLDER_REQUESTS.length} new
        </span>
      </div>

      <ul className="flex min-h-0 flex-1 flex-col divide-y divide-border">
        {PLACEHOLDER_REQUESTS.map((request) => {
          const strongMatch = request.match >= 70;
          return (
            <li
              key={`${request.category}-${request.date}`}
              className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  <span className="text-primary">[{request.category}]</span>
                  <span className="text-muted-foreground"> · </span>
                  <span
                    className={cn(
                      "font-semibold",
                      strongMatch ? "text-primary" : "text-secondary",
                    )}
                  >
                    {request.match}% match
                  </span>
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {request.description} · {request.date}
                </p>
              </div>
              <button
                type="button"
                className="shrink-0 text-sm font-semibold text-foreground hover:text-primary"
              >
                Review
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="mt-3 self-center text-sm font-medium text-primary hover:underline"
      >
        View all
      </button>
    </section>
  );
}

function FeaturedMatchCard({
  shortlisted,
  onToggleShortlist,
}: {
  shortlisted: boolean;
  onToggleShortlist: () => void;
}) {
  return (
    <section className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(ellipse_at_top,rgb(6_163_151_/_0.14),transparent_55%)]"
        aria-hidden
      />

      <div className="relative flex flex-1 flex-col px-6 pb-6 pt-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            Suggested for you
          </p>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
              <TrendingUp size={12} />
              {FEATURED_MATCH.match}% match
            </span>
            <button
              type="button"
              onClick={onToggleShortlist}
              aria-label={
                shortlisted ? "Remove from shortlist" : "Add to shortlist"
              }
              aria-pressed={shortlisted}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition",
                shortlisted
                  ? "bg-secondary/15 text-secondary"
                  : "bg-muted text-muted-foreground hover:text-secondary",
              )}
            >
              <Star
                size={16}
                strokeWidth={1.75}
                className={cn(shortlisted && "fill-secondary")}
              />
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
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

        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {FEATURED_MATCH.fit}
        </p>
        <p className="mt-1 text-xs text-muted-foreground/80">
          Brand name stays hidden until both sides accept an intro.
        </p>

        <button
          type="button"
          className="mt-6 inline-flex w-fit items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#058a80]"
        >
          Request intro
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}
