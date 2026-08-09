import {
  BarChart3,
  Download,
  Handshake,
  LayoutDashboard,
  Megaphone,
  Settings,
  Sparkles,
} from "lucide-react";

const sidebar = [
  { icon: LayoutDashboard, label: "Main screen" },
  { icon: Sparkles, label: "Find a partner" },
  { icon: Handshake, label: "Active campaigns" },
  { icon: Megaphone, label: "Incoming requests" },
  { icon: BarChart3, label: "Analytics", active: true },
  { icon: Settings, label: "Settings" },
];

const reachSeries = [
  42, 55, 68, 80, 95, 110, 125, 148, 168, 188, 210, 235, 255, 275, 282,
];
const engagementSeries = [
  55, 60, 65, 70, 74, 78, 82, 86, 90, 94, 98, 102, 108, 112, 115,
];

const channels = [
  { label: "Email", value: "3.7K", share: 24, color: "#06a397" },
  { label: "Website & online store", value: "2.9K", share: 19, color: "#ff6b35" },
  { label: "Social media", value: "2.4K", share: 16, color: "#5b8caf" },
  { label: "Paid advertising", value: "1.7K", share: 11, color: "#d4a84b" },
  { label: "Post-purchase", value: "1.4K", share: 9, color: "#5a9e6f" },
  { label: "Loyalty & customer accounts", value: "1.2K", share: 8, color: "#c4785a" },
  { label: "Packaging, flyers & QR codes", value: "1.1K", share: 7, color: "#9ca3af" },
  { label: "Other partner channels", value: "0.9K", share: 6, color: "#7c6b9c" },
];

const kpis = [
  { label: "Engagement rate", value: "5.4%" },
  { label: "Clicks / visits", value: "12.6K" },
  { label: "New audience reached", value: "48K" },
  { label: "Sales*", value: "$24.8K" },
  { label: "Campaign ROI*", value: "3.2x" },
  { label: "Active campaigns", value: "6" },
];

const campaignTypes = [
  { label: "Partner audience exchange", count: 2 },
  { label: "Partner bundle", count: 1 },
  { label: "Customer reactivation", count: 1 },
  { label: "Partner rewards", count: 1 },
  { label: "Growth ecosystem", count: 1 },
];

const pipeline = [
  { label: "Partnership opportunities", value: "36" },
  { label: "Introductions sent", value: "24" },
  { label: "Introductions accepted", value: "11" },
  { label: "Partnerships launched", value: "6" },
  { label: "Average match score", value: "74%" },
];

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

function VerifiedTick({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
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

export function DashboardPreview() {
  const left = 28;
  const top = 6;
  const width = 300;
  const height = 100;
  const plotW = width - left - 8;
  const plotH = height - top - 16;
  const maxY = 300;
  const reach = seriesToPoints(reachSeries, maxY, plotW, plotH, left, top);
  const engagement = seriesToPoints(
    engagementSeries,
    maxY,
    plotW,
    plotH,
    left,
    top,
  );

  return (
    <div className="relative w-full max-w-[640px]">
      <div className="overflow-hidden rounded-2xl border border-border bg-[#eceff3] shadow-[var(--shadow-soft)]">
        <div className="flex min-h-[420px]">
          <aside className="hidden w-[64px] shrink-0 flex-col items-center border-r border-black/10 bg-[#e8ebf0] py-3 sm:flex">
            <img
              src="/icon.svg"
              alt=""
              className="mb-3 h-8 w-8 object-contain"
            />
            <nav className="flex flex-1 flex-col items-center gap-1.5">
              {sidebar.map(({ icon: Icon, label, active }) => (
                <div
                  key={label}
                  title={label}
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    active
                      ? "bg-[#111827] text-white"
                      : "text-[#374151]"
                  }`}
                >
                  <Icon size={16} strokeWidth={1.75} />
                </div>
              ))}
            </nav>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:p-4">
            <header className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                    Analytics
                  </h2>
                  <VerifiedTick className="size-4 shrink-0 text-primary opacity-80" />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Partnership performance · January 2026
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden items-center gap-0.5 rounded-full bg-[#111827] px-[0.4375rem] py-0.5 text-[7px] font-semibold text-white sm:inline-flex">
                  <Download size={8} strokeWidth={2} aria-hidden />
                  Export report
                </div>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                  AT
                </div>
              </div>
            </header>

            <div className="grid gap-2 sm:grid-cols-2">
              <section className="rounded-xl border border-black/10 bg-white p-2.5">
                <div className="mb-0.5 flex items-baseline justify-between gap-2">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    Reach
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold tabular-nums tracking-tight">
                      282K
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      <span className="font-semibold text-secondary">15.2K</span>{" "}
                      engaged
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${width} ${height}`}
                  className="h-20 w-full"
                  aria-hidden
                >
                  {[0, 1, 2, 3].map((i) => {
                    const y = top + (i / 3) * plotH;
                    return (
                      <line
                        key={i}
                        x1={left}
                        x2={width - 8}
                        y1={y}
                        y2={y}
                        stroke="rgb(17 24 39 / 0.08)"
                        strokeWidth={1}
                      />
                    );
                  })}
                  <polyline
                    fill="none"
                    stroke="#ff6b35"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={engagement}
                  />
                  <polyline
                    fill="none"
                    stroke="#06a397"
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={reach}
                  />
                </svg>
                <div className="flex justify-center gap-3 text-[9px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-0.5 w-2.5 rounded bg-primary" />
                    Reach
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-block h-0 w-2.5 border-t border-dashed border-secondary" />
                    Engagement
                  </span>
                </div>
              </section>

              <section className="rounded-xl border border-black/10 bg-white p-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    Activation performance
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    Jan 1 – Jan 28
                  </p>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-base font-bold tabular-nums">15.2K</span>
                  <span className="text-[10px] font-medium text-primary">
                    +6%{" "}
                    <span className="font-normal text-muted-foreground">
                      engaged
                    </span>
                  </span>
                </div>
                <div className="mt-2 flex h-5 gap-0.5">
                  {channels.map((item) => (
                    <div
                      key={item.label}
                      className="h-full min-w-1 rounded-sm"
                      style={{
                        width: `${item.share}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  ))}
                </div>
                <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-0.5">
                  {channels.slice(0, 4).map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center justify-between gap-1 text-[9px]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-1 text-muted-foreground">
                        <span
                          className="size-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="shrink-0 tabular-nums font-semibold text-foreground">
                        {item.value}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div className="grid gap-2 sm:grid-cols-[1.15fr_0.85fr]">
              <div className="flex min-w-0 flex-col gap-1.5">
                <section className="grid grid-cols-3 gap-1.5">
                  {kpis.map((metric) => (
                    <div
                      key={metric.label}
                      className="flex flex-col items-center justify-center rounded-lg border border-black/10 bg-white px-1 py-1.5 text-center"
                    >
                      <p className="text-[8px] leading-tight text-muted-foreground">
                        {metric.label}
                      </p>
                      <p className="mt-0.5 text-xs font-bold tabular-nums tracking-tight text-foreground">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </section>
                <p className="text-[8px] text-muted-foreground">
                  * Verified commerce metrics
                </p>
                <section className="rounded-lg border border-black/10 bg-white px-2.5 py-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[10px] font-medium text-muted-foreground">
                      Partnership pipeline
                    </p>
                    <p className="text-[8px] text-muted-foreground">
                      Matching activity
                    </p>
                  </div>
                  <ul className="mt-1.5 grid grid-cols-5 gap-1">
                    {pipeline.map((item) => (
                      <li key={item.label} className="min-w-0 text-center">
                        <p className="truncate text-[7px] leading-tight text-muted-foreground">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-[10px] font-bold tabular-nums text-foreground">
                          {item.value}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <section className="rounded-xl border border-black/10 bg-white p-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    Campaign types
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    Jan 1 – Jan 28
                  </p>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-base font-bold tabular-nums">6</span>
                  <span className="text-[9px] text-muted-foreground">
                    campaigns this month
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1">
                  {campaignTypes.map((item) => (
                    <li key={item.label} className="space-y-0.5">
                      <div className="flex items-baseline justify-between gap-2 text-[9px]">
                        <span className="truncate text-muted-foreground">
                          {item.label}
                        </span>
                        <span className="font-bold tabular-nums text-foreground">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-1 overflow-hidden rounded-full bg-black/5">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${(item.count / 6) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
