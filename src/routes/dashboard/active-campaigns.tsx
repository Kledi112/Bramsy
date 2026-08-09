import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ScrollProgressRail } from "@/components/dashboard/ScrollProgressRail";
import { UserAccountMenu } from "@/components/dashboard/UserAccountMenu";
import type { AuthUser } from "@/lib/auth";
import {
  PLACEHOLDER_CAMPAIGNS,
  type Campaign,
  type CampaignStatus,
  type PartnerLogo,
} from "@/lib/campaigns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/active-campaigns")({
  component: ActiveCampaignsPage,
});

type CampaignStatusFilter = "all" | CampaignStatus;

const CAMPAIGNS_PER_PAGE = 5;

const STATUS_FILTERS: {
  id: CampaignStatusFilter;
  label: string;
  count: number;
}[] = [
  { id: "all", label: "All", count: 10 },
  { id: "live", label: "Live", count: 6 },
  { id: "ready-to-launch", label: "Ready to launch", count: 2 },
  { id: "setting-up", label: "Setting up", count: 1 },
  { id: "completed", label: "Completed", count: 1 },
];

const KPI_STATS = [
  { label: "Active campaigns", value: "9", delta: null, positive: true },
  { label: "Ready to launch", value: "2", delta: null, positive: true },
  { label: "Audience reached", value: "282K", delta: "+9%", positive: true },
  { label: "Engagement", value: "15.3K", delta: "+6%", positive: true },
] as const;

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

function ActiveCampaignsPage() {
  const { user } = Route.useRouteContext() as { user: AuthUser };
  const listRef = useRef<HTMLUListElement>(null);
  const [statusFilter, setStatusFilter] =
    useState<CampaignStatusFilter>("all");
  const [page, setPage] = useState(1);

  const partnershipCount = 10; // includes 1 completed
  const needsReply = 2;

  const campaigns =
    statusFilter === "all"
      ? PLACEHOLDER_CAMPAIGNS
      : PLACEHOLDER_CAMPAIGNS.filter((c) => c.status === statusFilter);

  const totalPages = Math.max(
    1,
    Math.ceil(campaigns.length / CAMPAIGNS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * CAMPAIGNS_PER_PAGE;
  const pageItems = campaigns.slice(pageStart, pageStart + CAMPAIGNS_PER_PAGE);
  const fillPage = pageItems.length >= CAMPAIGNS_PER_PAGE;

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <div className="flex w-full flex-col gap-3 pb-3 md:min-h-0 md:flex-1 md:overflow-hidden">
      <header className="flex shrink-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:truncate sm:text-2xl md:text-3xl">
            Active campaigns
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {partnershipCount} partnerships · {needsReply} need a reply
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/dashboard/find-a-partner"
            className="hidden rounded-full bg-secondary px-5 py-2 text-sm font-semibold text-secondary-foreground transition hover:opacity-90 sm:inline-flex"
          >
            Find a partner
          </Link>
          <UserAccountMenu
            name={user.fullName}
            avatarUrl={user.avatarUrl}
            avatarClassName="h-9 w-9 text-sm sm:h-10 sm:w-10"
          />
        </div>
      </header>

      <section className="shrink-0">
        <div
          className="scrollbar-hide flex min-h-10 shrink-0 items-end gap-x-5 overflow-x-auto border-b border-black/10"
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
                onClick={() => {
                  setStatusFilter(filter.id);
                  setPage(1);
                }}
                className={cn(
                  "-mb-px shrink-0 border-b-2 pb-2 text-sm font-semibold whitespace-nowrap transition-colors",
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

        <div className="relative mt-2.5 grid grid-cols-2 grid-rows-2 rounded-2xl bg-[#cfece9] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5),inset_0_1px_2px_rgb(6_163_151_/_0.12)] sm:grid-cols-4 sm:grid-rows-1">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-3.5 left-1/2 w-px -translate-x-1/2 bg-black/10 sm:hidden"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-4 top-1/2 h-px -translate-y-1/2 bg-black/10 sm:hidden"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-3.5 left-1/4 hidden w-px -translate-x-1/2 bg-black/10 sm:block"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-3.5 left-1/2 hidden w-px -translate-x-1/2 bg-black/10 sm:block"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-3.5 left-3/4 hidden w-px -translate-x-1/2 bg-black/10 sm:block"
          />
          {KPI_STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center px-3 py-3 text-center"
            >
              <p className="text-[11px] text-muted-foreground">{stat.label}</p>
              <div className="mt-0.5 flex items-baseline justify-center gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {stat.value}
                </span>
                {stat.delta ? (
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      stat.positive ? "text-primary" : "text-secondary",
                    )}
                  >
                    {stat.delta}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="relative flex w-full flex-col sm:pr-4 lg:pr-5 md:min-h-0 md:flex-1 md:overflow-hidden">
        {campaigns.length === 0 ? (
          <ul
            ref={listRef}
            className="flex w-full flex-col rounded-lg bg-white md:min-h-0 md:flex-1"
          >
            <li className="flex flex-col items-center justify-center py-12 text-center md:flex-1">
              <p className="text-sm text-muted-foreground">
                No campaigns in this status.
              </p>
            </li>
          </ul>
        ) : (
          <>
            <ul
              ref={listRef}
              className={cn(
                "flex min-w-0 w-full flex-col divide-y divide-black/10 rounded-lg bg-white",
                fillPage
                  ? "md:min-h-0 md:flex-1 md:overflow-hidden"
                  : "shrink-0",
              )}
            >
              {pageItems.map((campaign) => (
                <li
                  key={campaign.id}
                  className={cn(
                    "flex flex-col",
                    fillPage && "md:min-h-0 md:flex-1",
                  )}
                >
                  <CampaignRow campaign={campaign} fillPage={fillPage} />
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <nav
                className="mt-2.5 flex shrink-0 items-center justify-center gap-4 pb-1"
                aria-label="Campaign pages"
              >
                {currentPage > 1 ? (
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-foreground transition hover:opacity-70"
                  >
                    <ArrowLeft size={14} />
                    Prev
                  </button>
                ) : (
                  <span className="w-[3.25rem]" aria-hidden />
                )}

                <div className="flex items-center gap-3">
                  {Array.from({ length: totalPages }, (_, index) => {
                    const pageNumber = index + 1;
                    const active = pageNumber === currentPage;
                    return (
                      <button
                        key={pageNumber}
                        type="button"
                        onClick={() => setPage(pageNumber)}
                        aria-label={`Page ${pageNumber}`}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "text-sm font-semibold tabular-nums transition hover:opacity-70",
                          active ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}
                </div>

                {currentPage < totalPages ? (
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-foreground transition hover:opacity-70"
                  >
                    Next
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <span className="w-[3.5rem]" aria-hidden />
                )}
              </nav>
            )}
          </>
        )}

        <ScrollProgressRail trackRef={listRef} />
      </div>
    </div>
  );
}

function CampaignRow({
  campaign,
  fillPage,
}: {
  campaign: Campaign;
  fillPage: boolean;
}) {
  const ctaLabel = CTA_LABEL[campaign.status];

  return (
    <Link
      to="/dashboard/campaigns/$campaignId"
      params={{ campaignId: campaign.id }}
      className={cn(
        "group grid w-full grid-cols-1 gap-3 overflow-hidden px-4 py-3.5 text-left transition-colors hover:bg-black/[0.03] sm:grid-cols-4 sm:items-center sm:gap-4 sm:px-[1.4375rem] sm:py-[1.15rem] lg:gap-5",
        fillPage && "md:min-h-0 md:flex-1 md:py-[0.71875rem]",
      )}
    >
      <div className="min-w-0 overflow-hidden">
        <div className="flex items-start justify-between gap-2 sm:block">
          <p className="truncate text-sm font-bold tracking-tight text-foreground">
            {campaign.type}
          </p>
          <div className="shrink-0 sm:hidden">
            <StatusPill status={campaign.status} />
          </div>
        </div>

        <div className="mt-1.5 flex min-w-0 items-center gap-2">
          <OverlappingLogos logos={campaign.logos} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {campaign.partnerLabel}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {campaign.meta}
            </p>
          </div>
        </div>
      </div>

      <div className="hidden items-center justify-center sm:flex sm:-translate-x-[70px]">
        <StatusPill status={campaign.status} />
      </div>

      <div className="flex min-w-0 items-center justify-start overflow-hidden sm:-translate-x-[70px]">
        <CampaignStatusData campaign={campaign} />
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-start sm:gap-5">
        <div className="min-w-0 flex-1 sm:w-40 sm:flex-none sm:-translate-x-[70px]">
          <p className="text-xs text-muted-foreground">Performance</p>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  progressBarColor(campaign.progressScore),
                )}
                style={{ width: `${(campaign.progressScore / 10) * 100}%` }}
              />
            </div>
            <span className="shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground">
              {campaign.progressScore}/10
            </span>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#111827] transition group-hover:underline sm:ml-auto">
          {ctaLabel}
          <ArrowRight size={14} className="opacity-70" />
        </span>
      </div>
    </Link>
  );
}

function StatusPill({ status }: { status: CampaignStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        status === "live" && "bg-primary text-primary-foreground",
        status === "ready-to-launch" &&
          "bg-secondary text-secondary-foreground",
        status === "setting-up" && "bg-[#111827] text-white",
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
          className="mx-3 w-px shrink-0 self-stretch bg-black/10 sm:mx-4"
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
        valueClassName="text-lg"
      />
    );
  }

  if (campaign.status === "setting-up" && campaign.setupPercent != null) {
    return (
      <div className="w-full min-w-0 max-w-[12rem]">
        <p className="text-xs text-muted-foreground">
          Workspace setup:{" "}
          <span className="font-semibold tabular-nums text-foreground">
            {campaign.setupPercent}%
          </span>
        </p>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/10">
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
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-lg font-bold tracking-tight tabular-nums text-[#111827]",
          valueClassName,
        )}
      >
        {value}
      </p>
    </div>
  );
}

function OverlappingLogos({ logos }: { logos: PartnerLogo[] }) {
  return (
    <div className="flex shrink-0 items-center">
      {logos.map((logo, index) => (
        <div
          key={`${logo.name}-${index}`}
          className={cn(
            "flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-primary/15 text-[10px] font-bold text-primary",
            index > 0 && "-ml-2",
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
