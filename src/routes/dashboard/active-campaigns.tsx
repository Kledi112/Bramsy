import { useEffect, useRef, useState, type RefObject } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/active-campaigns")({
  component: ActiveCampaignsPage,
});

type CampaignStatus =
  | "setting-up"
  | "ready-to-launch"
  | "live"
  | "completed";

type CampaignStatusFilter = "all" | CampaignStatus;

type PartnerLogo = {
  name: string;
  src?: string;
  initial?: string;
};

type Campaign = {
  id: string;
  type: string;
  partnerLabel: string;
  logos: [PartnerLogo, PartnerLogo];
  status: CampaignStatus;
  /** Partnership progress score out of 10 — shown left of the status pill */
  progressScore: number;
  /** Channels · brand count · region — under partner names */
  meta: string;
  audienceReached?: string;
  engagement?: string;
  launchDate?: string;
  setupPercent?: number;
};

const STATUS_FILTERS: {
  id: CampaignStatusFilter;
  label: string;
  count: number;
}[] = [
  { id: "all", label: "All", count: 8 },
  { id: "live", label: "Live", count: 5 },
  { id: "ready-to-launch", label: "Ready to launch", count: 2 },
  { id: "setting-up", label: "Setting up", count: 1 },
  { id: "completed", label: "Completed", count: 0 },
];

const KPI_STATS = [
  { label: "Active campaigns", value: "8", delta: null },
  { label: "Ready to launch", value: "2", delta: null },
  { label: "Audience reached", value: "214K", delta: "+9%" },
  { label: "Engagement", value: "11.2K", delta: "+6%" },
] as const;

const PLACEHOLDER_CAMPAIGNS: Campaign[] = [
  {
    id: "audience-exchange-natural-lab",
    type: "Partner audience exchange",
    partnerLabel: "Natural Lab × Wellness partner",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Wellness partner", initial: "W" },
    ],
    status: "live",
    progressScore: 8,
    meta: "Email + Website · 2 brands · Germany",
    audienceReached: "42.8K",
    engagement: "2.4K",
  },
  {
    id: "partner-bundle-grove",
    type: "Partner bundle",
    partnerLabel: "Natural Lab × Grove Home",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Grove Home", initial: "G" },
    ],
    status: "live",
    progressScore: 9,
    meta: "Website + Email · 2 brands · Germany",
    audienceReached: "38.1K",
    engagement: "3.1K",
  },
  {
    id: "audience-exchange-pulse",
    type: "Partner audience exchange",
    partnerLabel: "Natural Lab × Pulse Athletics",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Pulse Athletics", initial: "P" },
    ],
    status: "live",
    progressScore: 7,
    meta: "Social + Email · 2 brands · Netherlands",
    audienceReached: "29.4K",
    engagement: "1.8K",
  },
  {
    id: "partner-rewards-lumen",
    type: "Partner rewards",
    partnerLabel: "Natural Lab × Lumen Coffee",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Lumen Coffee", initial: "L" },
    ],
    status: "live",
    progressScore: 8,
    meta: "Loyalty + Email · 2 brands · Germany",
    audienceReached: "21.6K",
    engagement: "1.5K",
  },
  {
    id: "customer-reactivation-north",
    type: "Customer reactivation",
    partnerLabel: "Natural Lab × North Trail",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "North Trail", initial: "N" },
    ],
    status: "live",
    progressScore: 6,
    meta: "Email + Post-purchase · 2 brands · Austria",
    audienceReached: "18.2K",
    engagement: "0.9K",
  },
  {
    id: "partner-bundle-viva",
    type: "Partner bundle",
    partnerLabel: "Natural Lab × Viva Collective",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Viva Collective", src: "/logos/viva-collective.png" },
    ],
    status: "ready-to-launch",
    progressScore: 6,
    meta: "Website + Email + Packaging · 2 brands · Germany",
    launchDate: "18 Aug 2026",
  },
  {
    id: "customer-reactivation-orbit",
    type: "Customer reactivation",
    partnerLabel: "Natural Lab × Orbit Goods",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Orbit Goods", src: "/logos/orbit-goods.png" },
    ],
    status: "ready-to-launch",
    progressScore: 5,
    meta: "Email + Social · 2 brands · Germany",
    launchDate: "25 Aug 2026",
  },
  {
    id: "partner-rewards-funkie",
    type: "Partner rewards",
    partnerLabel: "Natural Lab × Funkie",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Funkie", initial: "F" },
    ],
    status: "setting-up",
    progressScore: 7,
    meta: "3 brands · Germany",
    setupPercent: 72,
  },
];

function progressBarColor(score: number) {
  if (score >= 8) return "bg-primary";
  if (score >= 5) return "bg-secondary";
  return "bg-destructive";
}

const STATUS_LABEL: Record<CampaignStatus, string> = {
  "setting-up": "Setting up",
  "ready-to-launch": "Ready to launch",
  live: "Live",
  completed: "Completed",
};

const CTA_LABEL: Record<CampaignStatus, string> = {
  live: "View campaign",
  "ready-to-launch": "Open workspace",
  "setting-up": "Continue setup",
  completed: "View results",
};

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

/** Workspace route does not exist yet — open shared workspace directly when available. */
function openCampaignWorkspace(campaignId: string) {
  // TODO: navigate to shared campaign workspace (no intermediate detail page)
  void campaignId;
}

function ActiveCampaignsPage() {
  const { user } = Route.useRouteContext() as { user: AuthUser };
  const initials = initialsFromName(user.fullName);
  const listRef = useRef<HTMLUListElement>(null);
  const [statusFilter, setStatusFilter] =
    useState<CampaignStatusFilter>("all");

  const partnershipCount = 8;
  const needsReply = 2;

  const campaigns =
    statusFilter === "all"
      ? PLACEHOLDER_CAMPAIGNS
      : PLACEHOLDER_CAMPAIGNS.filter((c) => c.status === statusFilter);

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-5 pb-4">
      <header className="flex shrink-0 items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Active campaigns
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {partnershipCount} partnerships · {needsReply} need a reply
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/dashboard/find-a-partner"
            className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
          >
            Find a partner
          </Link>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary"
            aria-hidden
          >
            {initials}
          </div>
        </div>
      </header>

      <section className="shrink-0">
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-black/10"
          role="tablist"
          aria-label="Campaign status"
        >
          {STATUS_FILTERS.map((filter) => {
            const selected = statusFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setStatusFilter(filter.id)}
                className={cn(
                  "-mb-px border-b-2 pb-2.5 text-sm font-semibold transition-colors",
                  selected
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {filter.label}{" "}
                <span
                  className={cn(
                    "tabular-nums",
                    selected ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 border-b border-black/10 sm:grid-cols-4">
          {KPI_STATS.map((stat, index) => (
            <div
              key={stat.label}
              className={cn(
                "flex flex-col justify-center px-4 py-5 sm:px-6",
                index % 2 === 0 && "border-r border-black/10",
                index < 2 && "border-b border-black/10 sm:border-b-0",
                index === 1 && "sm:border-r sm:border-black/10",
                index === 2 && "sm:border-r sm:border-black/10",
              )}
            >
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                  {stat.value}
                </span>
                {stat.delta ? (
                  <span className="text-sm font-semibold text-primary">
                    {stat.delta}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="relative w-full sm:pr-4 lg:pr-5">
        <ul
          ref={listRef}
          className="flex min-w-0 w-full flex-col"
        >
          {campaigns.length === 0 ? (
            <li className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <p className="text-sm text-muted-foreground">
                No campaigns in this status.
              </p>
            </li>
          ) : (
            campaigns.map((campaign) => (
              <li key={campaign.id}>
                <CampaignRow campaign={campaign} />
              </li>
            ))
          )}
        </ul>

        <ScrollProgressRail trackRef={listRef} />
      </div>
    </div>
  );
}

function ScrollProgressRail({
  trackRef,
}: {
  trackRef: RefObject<HTMLElement | null>;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let node = el?.parentElement ?? null;
      while (node) {
        const { overflowY } = getComputedStyle(node);
        if (overflowY === "auto" || overflowY === "scroll") return node;
        node = node.parentElement;
      }
      return null;
    };

    const track = trackRef.current;
    const scrollParent = findScrollParent(railRef.current);
    if (!track || !scrollParent) return;

    const update = () => {
      const parentRect = scrollParent.getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();
      const trackTop =
        trackRect.top - parentRect.top + scrollParent.scrollTop;
      const trackHeight = track.offsetHeight;
      const viewHeight = scrollParent.clientHeight;
      const pageMax = scrollParent.scrollHeight - viewHeight;
      const start = trackTop;
      const end = trackTop + trackHeight - viewHeight;
      const range = end - start;

      // Show whenever the page can scroll (header + list often overflows
      // even if the list alone is shorter than the viewport).
      setVisible(pageMax > 8 && trackHeight > 0);

      if (range <= 0) {
        setProgress(scrollParent.scrollTop >= start ? 1 : 0);
        return;
      }
      setProgress(
        Math.min(
          1,
          Math.max(0, (scrollParent.scrollTop - start) / range),
        ),
      );
    };

    update();
    scrollParent.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(scrollParent);
    observer.observe(track);

    return () => {
      scrollParent.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [trackRef]);

  return (
    <div
      ref={railRef}
      className={cn(
        "pointer-events-none absolute inset-y-0 right-0 hidden w-1.5 sm:block sm:-right-1 lg:-right-2",
        !visible && "opacity-0",
      )}
      aria-hidden={!visible}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full bg-[#111827]/15">
        <div
          className="absolute inset-x-0 top-0 rounded-full bg-[#111827] transition-[height] duration-150 ease-out"
          style={{ height: `${Math.max(progress * 100, visible ? 4 : 0)}%` }}
        />
      </div>
    </div>
  );
}

function CampaignRow({ campaign }: { campaign: Campaign }) {
  const isLive = campaign.status === "live";
  const isReady = campaign.status === "ready-to-launch";
  const ctaLabel = CTA_LABEL[campaign.status];

  return (
    <button
      type="button"
      onClick={() => openCampaignWorkspace(campaign.id)}
      className={cn(
        "group grid w-full grid-cols-1 gap-4 border-b border-black/10 px-3 py-4 text-left transition-colors sm:grid-cols-4 sm:items-center sm:gap-5 sm:px-4 lg:gap-6",
        isLive
          ? "rounded-2xl border-b-0 bg-[#cfece9] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5),inset_0_1px_2px_rgb(6_163_151_/_0.12)] sm:mb-2"
          : "hover:bg-[#eceff3]/55",
      )}
    >
      <div className="min-w-0">
        <p className="text-base font-bold tracking-tight text-foreground">
          {campaign.type}
        </p>

        <div className="mt-2.5 flex min-w-0 items-center gap-2.5">
          <OverlappingLogos logos={campaign.logos} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {campaign.partnerLabel}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {campaign.meta}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center sm:-translate-x-[70px]">
        <StatusPill status={campaign.status} />
      </div>

      <div className="flex min-w-0 items-center justify-start sm:-translate-x-[70px]">
        <CampaignStatusData campaign={campaign} />
      </div>

      <div className="flex items-center justify-start gap-5 sm:gap-6">
        <div className="w-36 shrink-0 sm:-translate-x-[70px] sm:w-44">
          <p className="text-sm text-muted-foreground">Performance</p>
          <div className="mt-1.5 flex items-center gap-2.5">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  progressBarColor(campaign.progressScore),
                )}
                style={{ width: `${(campaign.progressScore / 10) * 100}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
              {campaign.progressScore}/10
            </span>
          </div>
        </div>

        <span
          className={cn(
            "ml-auto inline-flex shrink-0 items-center gap-1 text-sm font-semibold transition group-hover:underline",
            isReady ? "text-secondary" : "text-primary",
          )}
        >
          {ctaLabel}
          <ArrowRight size={14} className="opacity-70" />
        </span>
      </div>
    </button>
  );
}

function StatusPill({ status }: { status: CampaignStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap",
        status === "live" && "bg-primary text-primary-foreground",
        status === "ready-to-launch" &&
          "bg-secondary text-secondary-foreground",
        status === "setting-up" && "bg-[#1f2937] text-white",
        status === "completed" && "bg-black/10 text-foreground",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

function CampaignStatusData({ campaign }: { campaign: Campaign }) {
  if (campaign.status === "live") {
    return (
      <div className="flex min-w-0 items-stretch">
        <DataStat label="Audience reached:" value={campaign.audienceReached!} />
        <div
          className="mx-5 w-px shrink-0 self-stretch bg-black/10"
          aria-hidden
        />
        <DataStat label="Engagement:" value={campaign.engagement!} />
      </div>
    );
  }

  if (campaign.status === "ready-to-launch") {
    return (
      <DataStat
        label="Launch date:"
        value={campaign.launchDate!}
        valueClassName="text-[1.275rem]"
      />
    );
  }

  if (campaign.status === "setting-up" && campaign.setupPercent != null) {
    return (
      <div className="w-full min-w-0 max-w-[13rem]">
        <p className="text-sm text-muted-foreground">
          Workspace setup:{" "}
          <span className="font-semibold tabular-nums text-foreground">
            {campaign.setupPercent}%
          </span>
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${campaign.setupPercent}%` }}
          />
        </div>
      </div>
    );
  }

  return null;
}

function DataStat({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-2xl font-bold tracking-tight tabular-nums text-[#111827]",
          valueClassName,
        )}
      >
        {value}
      </p>
    </div>
  );
}

function OverlappingLogos({
  logos,
}: {
  logos: [PartnerLogo, PartnerLogo];
}) {
  return (
    <div className="flex shrink-0 items-center">
      {logos.map((logo, index) => (
        <div
          key={`${logo.name}-${index}`}
          className={cn(
            "flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-[#eceff3] bg-primary/15 text-xs font-bold text-primary",
            index > 0 && "-ml-2.5",
          )}
          style={{ zIndex: logos.length - index }}
        >
          {logo.src ? (
            <img
              src={logo.src}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden>{logo.initial ?? logo.name.slice(0, 1)}</span>
          )}
        </div>
      ))}
    </div>
  );
}
