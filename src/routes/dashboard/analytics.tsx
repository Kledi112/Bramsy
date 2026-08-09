import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Loader2, Lock } from "lucide-react";
import { UserAccountMenu } from "@/components/dashboard/UserAccountMenu";
import type { AuthUser } from "@/lib/auth";
import { downloadAnalyticsPdf } from "@/lib/analyticsPdf";
import { ACTIVATION_CHANNEL_OPTIONS, CAMPAIGN_OPTIONS } from "@/lib/partnershipMatrices";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/analytics")({
  component: AnalyticsPage,
});

const panel = "rounded-2xl border border-black/10 bg-white";

/**
 * Brand-profile verification only — never campaign-level.
 * Flip to false to preview the locked commerce-metric state.
 */
const BRAND_VERIFIED = true;

const VERIFIED_METRIC_HELPER =
  "Available for Verified Bramsy Profiles with the required commerce integration.";

function formatK(n: number) {
  if (n >= 1000) {
    const k = n / 1000;
    return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K`;
  }
  return String(n);
}

function formatMoney(n: number) {
  if (n >= 1000) {
    const k = n / 1000;
    return `$${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K`;
  }
  return `$${n}`;
}

/**
 * Single coherent January snapshot — every UI number derives from here.
 * Funnel: Reach → Engaged → Clicks → Sales
 * Campaigns: type counts sum = active campaigns = partnerships launched
 */
const REACH = 282_000;
const ENGAGEMENT_RATE = 0.054; // 5.4% of reach
const ENGAGED = Math.round(REACH * ENGAGEMENT_RATE); // 15,228
const CLICKS = 12_600; // subset of engaged
const NEW_AUDIENCE = 48_000; // subset of reach
const SALES = 24_800;
const CAMPAIGN_ROI = 3.2;
const ENGAGED_DELTA = "+6%";

/** Campaign counts by type — must sum to active campaigns. */
const CAMPAIGN_TYPE_COUNTS: Record<
  (typeof CAMPAIGN_OPTIONS)[number]["id"],
  number
> = {
  "audience-exchange": 2,
  "partner-bundle": 1,
  "customer-reactivation": 1,
  "partner-rewards": 1,
  "growth-ecosystem": 1,
};

const CAMPAIGN_TYPE_MIX = [...CAMPAIGN_OPTIONS]
  .map((campaign) => ({
    id: campaign.id,
    label: campaign.title,
    count: CAMPAIGN_TYPE_COUNTS[campaign.id],
  }))
  .sort((a, b) => b.count - a.count);

const ACTIVE_CAMPAIGNS = CAMPAIGN_TYPE_MIX.reduce(
  (sum, item) => sum + item.count,
  0,
);

/** Channel shares sum to 100%; values allocate ENGAGED so the mix totals match. */
const CHANNEL_SHARES = {
  email: 24,
  website: 19,
  social: 16,
  paid: 11,
  "post-purchase": 9,
  loyalty: 8,
  packaging: 7,
  other: 6,
} as const satisfies Record<
  (typeof ACTIVATION_CHANNEL_OPTIONS)[number]["id"],
  number
>;

const CHANNEL_COLORS: Record<
  (typeof ACTIVATION_CHANNEL_OPTIONS)[number]["id"],
  string
> = {
  email: "#06a397",
  website: "#ff6b35",
  social: "#5b8caf",
  paid: "#d4a84b",
  "post-purchase": "#5a9e6f",
  loyalty: "#c4785a",
  packaging: "#9ca3af",
  other: "#7c6b9c",
};

const CHANNEL_MIX_METRICS = Object.fromEntries(
  ACTIVATION_CHANNEL_OPTIONS.map((channel) => {
    const share = CHANNEL_SHARES[channel.id];
    const absolute = Math.round((ENGAGED * share) / 100);
    return [
      channel.id,
      {
        value: formatK(absolute),
        share,
        color: CHANNEL_COLORS[channel.id],
        absolute,
      },
    ];
  }),
) as Record<
  (typeof ACTIVATION_CHANNEL_OPTIONS)[number]["id"],
  { value: string; share: number; color: string; absolute: number }
>;

/** Fix rounding so channel absolutes sum exactly to ENGAGED. */
{
  const ids = ACTIVATION_CHANNEL_OPTIONS.map((c) => c.id);
  const sum = ids.reduce((s, id) => s + CHANNEL_MIX_METRICS[id].absolute, 0);
  const drift = ENGAGED - sum;
  if (drift !== 0) {
    const last = ids[ids.length - 1]!;
    CHANNEL_MIX_METRICS[last].absolute += drift;
    CHANNEL_MIX_METRICS[last].value = formatK(CHANNEL_MIX_METRICS[last].absolute);
  }
}

const TRAFFIC_MIX = ACTIVATION_CHANNEL_OPTIONS.map((channel) => ({
  label: channel.label,
  ...CHANNEL_MIX_METRICS[channel.id],
}));

const REACH_LABEL = formatK(REACH);
const ENGAGED_LABEL = formatK(ENGAGED);
const SALES_LABEL = formatMoney(SALES);
const ENGAGEMENT_RATE_LABEL = `${(ENGAGEMENT_RATE * 100).toFixed(1)}%`;
const CLICKS_LABEL = formatK(CLICKS);
const NEW_AUDIENCE_LABEL = formatK(NEW_AUDIENCE);
const ROI_LABEL = `${CAMPAIGN_ROI}x`;

type PerformanceKpi = {
  label: string;
  value: string;
  /** Advanced commerce metrics for Verified Bramsy Profiles only. */
  verifiedOnly?: boolean;
};

/** Reach stays in the chart only — not repeated as a KPI card. */
const PERFORMANCE_KPIS: PerformanceKpi[] = [
  { label: "Engagement rate", value: ENGAGEMENT_RATE_LABEL },
  { label: "Clicks / visits", value: CLICKS_LABEL },
  { label: "New audience reached", value: NEW_AUDIENCE_LABEL },
  { label: "Sales", value: SALES_LABEL, verifiedOnly: true },
  { label: "Campaign ROI", value: ROI_LABEL, verifiedOnly: true },
  { label: "Active campaigns", value: String(ACTIVE_CAMPAIGNS) },
];

/** Matching activity — launched equals active campaigns. */
const PARTNERSHIP_PIPELINE = [
  { label: "Partnership opportunities", value: "36" },
  { label: "Introductions sent", value: "24" },
  { label: "Introductions accepted", value: "11" },
  { label: "Partnerships launched", value: String(ACTIVE_CAMPAIGNS) },
  { label: "Average match score", value: "74%" },
] as const;

/** Reach series scaled 0–300 (K). Last point = REACH / 1000. */
const REACH_SERIES = [
  42, 48, 55, 52, 68, 74, 80, 88, 95, 102, 110, 118, 125, 138, 148, 155, 168,
  175, 188, 198, 210, 222, 235, 248, 255, 268, 275, REACH / 1000,
];

/**
 * Engagement index on the same chart axis (visual trend only).
 * Absolute engaged volume is ENGAGED / ENGAGED_LABEL, not this series.
 */
const ENGAGEMENT_SERIES = [
  55, 58, 60, 62, 65, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94,
  96, 98, 100, 102, 105, 108, 110, 112, 115,
];

const X_LABELS = ["Jan 1", "Jan 7", "Jan 14", "Jan 21", "Jan 28"] as const;
const Y_LABELS = ["300K", "250K", "200K", "150K", "100K", "50K", "0"] as const;

async function exportAnalyticsReport(verified: boolean) {
  await downloadAnalyticsPdf({
    period: "January 2026",
    dateRange: "Jan 1 – Jan 28",
    reachTotal: REACH_LABEL,
    engagedTotal: ENGAGED_LABEL,
    engagedDelta: ENGAGED_DELTA,
    reachSeries: [...REACH_SERIES],
    engagementSeries: [...ENGAGEMENT_SERIES],
    xLabels: [...X_LABELS],
    yLabels: [...Y_LABELS],
    trafficMix: TRAFFIC_MIX.map((item) => ({
      label: item.label,
      value: item.value,
      share: item.share,
      color: item.color,
    })),
    kpis: PERFORMANCE_KPIS.map((item) => ({
      label: item.verifiedOnly ? `${item.label}*` : item.label,
      value: item.verifiedOnly && !verified ? "—" : item.value,
    })),
    partnershipPipeline: PARTNERSHIP_PIPELINE.map((item) => ({
      label: item.label,
      value: item.value,
    })),
    campaignTypes: CAMPAIGN_TYPE_MIX.map((item) => ({
      label: item.label,
      count: item.count,
    })),
    activeCampaigns: ACTIVE_CAMPAIGNS,
    verified,
  });
}

function AnalyticsPage() {
  const { user } = Route.useRouteContext() as { user: AuthUser };
  const [exporting, setExporting] = useState(false);
  const verified = BRAND_VERIFIED;

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportAnalyticsReport(verified);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="relative flex w-full flex-col gap-2.5 pb-2 sm:pr-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-5">
      <header className="flex shrink-0 items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-1.5">
            <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Analytics
            </h1>
            {verified ? (
              <span title="Verified by Bramsy" className="inline-flex">
                <VerifiedBadge className="size-5 opacity-70 sm:size-6" />
              </span>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Partnership performance · January 2026
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={exporting}
            aria-label={exporting ? "Exporting report" : "Export report"}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111827] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-wait disabled:opacity-70 sm:px-[1.0625rem] sm:py-[0.53125rem] sm:text-[0.74375rem]"
          >
            {exporting ? (
              <Loader2 size={14} strokeWidth={2} className="animate-spin" aria-hidden />
            ) : (
              <Download size={14} strokeWidth={2} aria-hidden />
            )}
            <span className="hidden sm:inline">
              {exporting ? "Exporting…" : "Export report"}
            </span>
          </button>
          <UserAccountMenu
            name={user.fullName}
            avatarUrl={user.avatarUrl}
            avatarClassName="h-9 w-9 text-sm"
          />
        </div>
      </header>

      <div className="grid gap-2.5 lg:min-h-0 lg:flex-1 lg:grid-cols-2">
        <section
          className={cn(
            panel,
            "flex min-h-[16rem] flex-col p-3.5 lg:min-h-0 lg:h-full",
          )}
        >
          <div className="mb-1.5 flex shrink-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <h2 className="text-sm font-medium text-muted-foreground">Reach</h2>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:justify-end">
              <p className="text-xl font-bold tabular-nums tracking-tight text-foreground sm:text-2xl">
                {REACH_LABEL}
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold tabular-nums text-secondary">
                  {ENGAGED_LABEL}
                </span>{" "}
                engaged
              </p>
            </div>
          </div>
          <div className="min-h-[12rem] flex-1">
            <ReachChart />
          </div>
        </section>

        <section
          className={cn(
            panel,
            "flex min-h-[16rem] flex-col overflow-hidden p-3.5 lg:min-h-0 lg:h-full",
          )}
        >
          <TrafficMixChart />
        </section>
      </div>

      <div className="grid shrink-0 gap-2.5 lg:grid-cols-[1fr_0.85fr]">
        <div className="flex min-w-0 flex-col gap-2.5">
          <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PERFORMANCE_KPIS.map((metric) => {
              const locked = Boolean(metric.verifiedOnly && !verified);
              return (
                <div
                  key={metric.label}
                  title={locked ? VERIFIED_METRIC_HELPER : undefined}
                  aria-label={
                    locked
                      ? `${metric.label}: unavailable. ${VERIFIED_METRIC_HELPER}`
                      : `${metric.label}: ${metric.value}`
                  }
                  className={cn(
                    "flex flex-col items-center justify-center rounded-xl border border-black/10 bg-white px-3 py-2.5 text-center",
                    locked && "cursor-help bg-black/[0.015]",
                  )}
                >
                  <p className="text-[11px] leading-snug text-muted-foreground">
                    {metric.label}
                    {metric.verifiedOnly ? (
                      <span className="text-muted-foreground/80">*</span>
                    ) : null}
                  </p>
                  <p
                    className={cn(
                      "mt-1 inline-flex items-center gap-1 text-xl font-bold tabular-nums tracking-tight",
                      locked ? "text-muted-foreground/70" : "text-foreground",
                    )}
                  >
                    {locked ? (
                      <>
                        <Lock
                          size={12}
                          strokeWidth={2}
                          className="opacity-50"
                          aria-hidden
                        />
                        <span>—</span>
                      </>
                    ) : (
                      metric.value
                    )}
                  </p>
                </div>
              );
            })}
          </section>

          <p className="text-[11px] leading-snug text-muted-foreground">
            {verified ? (
              <>
                <span aria-hidden>*</span> Verified commerce metrics
              </>
            ) : (
              <>
                <span aria-hidden>*</span> Available for{" "}
                <VerifiedBadge className="mx-0.5 inline size-3 align-[-0.15em] opacity-70" />{" "}
                Verified Bramsy Profiles with the required commerce integration.
              </>
            )}
          </p>

          <PartnershipPipeline />
        </div>

        <aside className={cn(panel, "flex flex-col p-3.5")}>
          <CampaignTypeMix />
        </aside>
      </div>
    </div>
  );
}

function VerifiedBadge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-3.5 shrink-0 text-primary", className)}
      aria-label="Verified by Bramsy"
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

function PartnershipPipeline() {
  return (
    <section className={cn(panel, "px-3.5 py-3")}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Partnership pipeline
        </h2>
        <p className="text-[10px] text-muted-foreground">Matching activity</p>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-5">
        {PARTNERSHIP_PIPELINE.map((item) => (
          <li key={item.label} className="min-w-0 text-center sm:text-left">
            <p className="truncate text-[10px] leading-snug text-muted-foreground">
              {item.label}
            </p>
            <p className="mt-0.5 text-sm font-bold tabular-nums tracking-tight text-foreground">
              {item.value}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CampaignTypeMix() {
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Campaign types
        </h2>
        <p className="text-xs text-muted-foreground">Jan 1 – Jan 28</p>
      </div>

      <div className="flex flex-wrap items-baseline gap-2">
        <p className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
          {ACTIVE_CAMPAIGNS}
        </p>
        <p className="text-xs text-muted-foreground">campaigns this month</p>
      </div>

      <ul className="flex flex-1 flex-col justify-center gap-1.5">
        {CAMPAIGN_TYPE_MIX.map((item) => {
          const share =
            ACTIVE_CAMPAIGNS > 0
              ? (item.count / ACTIVE_CAMPAIGNS) * 100
              : 0;
          return (
            <li key={item.id} className="space-y-1">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-xs text-muted-foreground sm:text-sm">
                  {item.label}
                </span>
                <span className="shrink-0 text-sm font-bold tabular-nums text-foreground">
                  {item.count}
                </span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-black/5">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${share}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function seriesToPoints(
  values: number[],
  maxY: number,
  plotW: number,
  plotH: number,
  left: number,
  top: number,
) {
  return values
    .map((v, i) => {
      const x = left + (i / (values.length - 1)) * plotW;
      const y = top + (1 - v / maxY) * plotH;
      return `${x},${y}`;
    })
    .join(" ");
}

function ReachChart() {
  const left = 44;
  const right = 12;
  const top = 8;
  const bottom = 28;
  const width = 560;
  const height = 220;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const maxY = 300;

  const reach = seriesToPoints(REACH_SERIES, maxY, plotW, plotH, left, top);
  const engagement = seriesToPoints(
    ENGAGEMENT_SERIES,
    maxY,
    plotW,
    plotH,
    left,
    top,
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="min-h-0 w-full flex-1"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Reach and engagement from January 1 to January 28"
      >
        {Y_LABELS.map((label, i) => {
          const y = top + (i / (Y_LABELS.length - 1)) * plotH;
          return (
            <g key={label}>
              <line
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
                stroke="rgb(17 24 39 / 0.08)"
                strokeWidth={1}
              />
              <text
                x={left - 8}
                y={y + 3}
                textAnchor="end"
                fill="#9ca3af"
                fontSize="10"
                fontFamily="DM Sans, sans-serif"
              >
                {label}
              </text>
            </g>
          );
        })}

        <polyline
          fill="none"
          stroke="#ff6b35"
          strokeWidth={2}
          strokeDasharray="5 4"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={engagement}
        />
        <polyline
          fill="none"
          stroke="#06a397"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={reach}
        />

        {X_LABELS.map((label, i) => {
          const x = left + (i / (X_LABELS.length - 1)) * plotW;
          return (
            <text
              key={label}
              x={x}
              y={height - 8}
              textAnchor="middle"
              fill="#9ca3af"
              fontSize="10"
              fontFamily="DM Sans, sans-serif"
            >
              {label}
            </text>
          );
        })}
      </svg>

      <div className="mt-0.5 flex shrink-0 items-center justify-center gap-5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-primary" aria-hidden />
          Reach
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0 w-4 border-t-2 border-dashed border-secondary"
            aria-hidden
          />
          Engagement
        </span>
      </div>
    </div>
  );
}

function TrafficMixChart() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="flex h-full min-h-0 flex-col items-stretch justify-center gap-2.5">
      <div className="flex shrink-0 items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Activation performance
        </h2>
        <p className="text-xs text-muted-foreground">Jan 1 – Jan 28</p>
      </div>

      <div className="flex shrink-0 flex-wrap items-baseline gap-2">
        <p className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
          {ENGAGED_LABEL}
        </p>
        <p className="text-sm text-primary">
          {ENGAGED_DELTA}{" "}
          <span className="text-muted-foreground">engaged</span>
        </p>
      </div>

      <div
        className="flex h-8 shrink-0 gap-1"
        role="img"
        aria-label="Activation performance by channel"
        onMouseLeave={() => setHovered(null)}
      >
        {TRAFFIC_MIX.map((item) => {
          const active = hovered === item.label;
          const dimmed = hovered !== null && !active;
          return (
            <button
              key={item.label}
              type="button"
              title={`${item.label} — ${item.value} (${item.share}%)`}
              aria-label={`${item.label}: ${item.value}, ${item.share}%`}
              className={cn(
                "h-full min-w-2 rounded-md transition-all duration-200",
                dimmed && "opacity-40",
                active && "brightness-110",
              )}
              style={{
                width: `${item.share}%`,
                backgroundColor: item.color,
              }}
              onMouseEnter={() => setHovered(item.label)}
              onFocus={() => setHovered(item.label)}
              onBlur={() => setHovered(null)}
            />
          );
        })}
      </div>

      <div className="mt-3 shrink-0 border-t border-black/10 pt-5">
        <ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
          {TRAFFIC_MIX.map((item) => {
            const active = hovered === item.label;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1 text-left text-sm transition-colors",
                    active ? "bg-black/5" : "hover:bg-black/[0.03]",
                  )}
                  onMouseEnter={() => setHovered(item.label)}
                  onFocus={() => setHovered(item.label)}
                  onBlur={() => setHovered(null)}
                >
                  <span className="inline-flex min-w-0 items-center gap-2 text-muted-foreground">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">
                    <span className="font-semibold text-foreground">
                      {item.value}
                    </span>
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {item.share}%
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
