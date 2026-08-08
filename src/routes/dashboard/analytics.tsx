import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, Download, Loader2 } from "lucide-react";
import { ScrollProgressRail } from "@/components/dashboard/ScrollProgressRail";
import type { AuthUser } from "@/lib/auth";
import { downloadAnalyticsPdf } from "@/lib/analyticsPdf";
import { ACTIVATION_CHANNEL_OPTIONS } from "@/lib/partnershipMatrices";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/analytics")({
  component: AnalyticsPage,
});

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

const panel = "rounded-2xl border border-black/10 bg-white";

/** Reach series scaled 0–300 (K). Matches mockup upward trend. */
const REACH_SERIES = [
  42, 48, 55, 52, 68, 74, 80, 88, 95, 102, 110, 118, 125, 138, 148, 155, 168,
  175, 188, 198, 210, 222, 235, 248, 255, 268, 275, 282,
];

/** Engagement series — flatter orange dashed line under reach. */
const ENGAGEMENT_SERIES = [
  55, 58, 60, 62, 65, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94,
  96, 98, 100, 102, 105, 108, 110, 112, 115,
];

/** Engagement by activation channel — labels match ACTIVATION_CHANNEL_OPTIONS */
const CHANNEL_MIX_METRICS: Record<
  (typeof ACTIVATION_CHANNEL_OPTIONS)[number]["id"],
  { value: string; share: number; color: string }
> = {
  email: { value: "4.3K", share: 28, color: "#06a397" },
  website: { value: "3.4K", share: 22, color: "#ff6b35" },
  social: { value: "2.8K", share: 18, color: "#5b8caf" },
  paid: { value: "1.8K", share: 12, color: "#d4a84b" },
  "post-purchase": { value: "1.2K", share: 8, color: "#5a9e6f" },
  loyalty: { value: "1.1K", share: 7, color: "#c4785a" },
  packaging: { value: "0.8K", share: 5, color: "#9ca3af" },
};

const TRAFFIC_MIX = ACTIVATION_CHANNEL_OPTIONS.map((channel) => ({
  label: channel.label,
  ...CHANNEL_MIX_METRICS[channel.id],
}));

const KPI_METRICS = [
  { label: "Total reach", value: "282K" },
  { label: "Engagement rate", value: "5.4%" },
  { label: "Live campaigns", value: "6" },
  { label: "Avg. match rate", value: "74%" },
  { label: "Active partners", value: "9" },
  { label: "Audience reached", value: "282K" },
  { label: "New intros", value: "24" },
  { label: "Accepted intros", value: "11" },
  { label: "Avg. engagement time", value: "00:00:42" },
  { label: "Profile views", value: "1.8K" },
  { label: "Conversions", value: "931" },
  { label: "Campaign ROI", value: "3.2x" },
] as const;

const CAMPAIGN_ROWS = [
  {
    campaign: "Summer Glow",
    partner: "Natural Lab",
    status: "live" as const,
    reach: "94K",
    engagement: "5.7%",
  },
  {
    campaign: "Wellness January",
    partner: "Viva Collective",
    status: "live" as const,
    reach: "71K",
    engagement: "5.2%",
  },
  {
    campaign: "Orbit Essentials",
    partner: "Orbit Goods",
    status: "completed" as const,
    reach: "58K",
    engagement: "4.6%",
  },
] as const;

const X_LABELS = ["Jan 1", "Jan 7", "Jan 14", "Jan 21", "Jan 28"] as const;
const Y_LABELS = ["300K", "250K", "200K", "150K", "100K", "50K", "0"] as const;

async function exportAnalyticsReport() {
  await downloadAnalyticsPdf({
    period: "January 2026",
    reachTotal: "282K",
    engagedTotal: "15.4K",
    engagedDelta: "+6%",
    reachSeries: [...REACH_SERIES],
    engagementSeries: [...ENGAGEMENT_SERIES],
    xLabels: [...X_LABELS],
    yLabels: [...Y_LABELS],
    trafficMix: TRAFFIC_MIX.map((item) => ({ ...item })),
    kpis: KPI_METRICS.map((item) => ({ ...item })),
    campaigns: CAMPAIGN_ROWS.map((item) => ({ ...item })),
  });
}

function AnalyticsPage() {
  const { user } = Route.useRouteContext() as { user: AuthUser };
  const initials = initialsFromName(user.fullName);
  const [exporting, setExporting] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportAnalyticsReport();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="relative w-full sm:pr-4 lg:pr-5">
      <div ref={contentRef} className="flex w-full flex-col gap-4 pb-8">
      <header className="flex shrink-0 items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Partnership performance · January 2026
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
          >
            {exporting ? (
              <Loader2 size={16} strokeWidth={2} className="animate-spin" aria-hidden />
            ) : (
              <Download size={16} strokeWidth={2} aria-hidden />
            )}
            {exporting ? "Exporting…" : "Export report"}
          </button>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary"
            aria-label={user.fullName}
          >
            {initials}
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={cn(panel, "p-5")}>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-medium text-muted-foreground">Reach</h2>
            <p className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
              282K
            </p>
          </div>
          <ReachChart />
        </section>

        <section className={cn(panel, "flex flex-col p-5")}>
          <TrafficMixChart />
        </section>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {KPI_METRICS.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-black/10 bg-white px-3.5 py-4"
          >
            <p className="text-[11px] leading-snug text-muted-foreground">
              {metric.label}
            </p>
            <p className="mt-2 text-xl font-bold tabular-nums tracking-tight text-foreground sm:text-2xl">
              {metric.value}
            </p>
          </div>
        ))}
      </section>

      <section className={cn(panel, "overflow-hidden")}>
        <div className="border-b border-black/10 px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">
            Campaign performance
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-xs font-semibold text-muted-foreground">
                <th className="px-5 py-3 font-semibold">Campaign</th>
                <th className="px-5 py-3 font-semibold">Partner</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    Reach
                    <ArrowDown size={12} strokeWidth={2.5} aria-hidden />
                  </span>
                </th>
                <th className="px-5 py-3 font-semibold">Engagement</th>
                <th className="px-5 py-3 font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {CAMPAIGN_ROWS.map((row) => (
                <tr
                  key={row.campaign}
                  className="border-b border-black/5 last:border-b-0"
                >
                  <td className="px-5 py-3.5 font-semibold text-foreground">
                    {row.campaign}
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">
                    {row.partner}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        row.status === "live"
                          ? "bg-primary/15 text-primary"
                          : "bg-black/8 text-muted-foreground",
                      )}
                    >
                      {row.status === "live" ? "Live" : "Completed"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 tabular-nums font-medium text-foreground">
                    {row.reach}
                  </td>
                  <td className="px-5 py-3.5 tabular-nums text-foreground">
                    {row.engagement}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      className="font-semibold text-primary transition hover:underline"
                    >
                      View →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </div>
      <ScrollProgressRail trackRef={contentRef} />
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
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-52 w-full"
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

      <div className="mt-1 flex items-center justify-center gap-5 text-xs text-muted-foreground">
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
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Traffic mix
        </h2>
        <p className="text-xs text-muted-foreground">Jan 1 – Jan 28</p>
      </div>

      <div className="flex flex-wrap items-baseline gap-2">
        <p className="text-3xl font-bold tabular-nums tracking-tight text-foreground">
          15.4K
        </p>
        <p className="text-sm text-primary">
          +6% <span className="text-muted-foreground">engaged</span>
        </p>
      </div>

      <div
        className="flex h-11 gap-1"
        role="img"
        aria-label="Traffic mix by channel"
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

      <div className="border-t border-black/10 pt-3">
        <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {TRAFFIC_MIX.map((item) => {
            const active = hovered === item.label;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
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
