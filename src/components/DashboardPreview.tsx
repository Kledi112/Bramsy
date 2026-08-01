import {
  BarChart3,
  Bookmark,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Settings,
  Sparkles,
} from "lucide-react";

const sidebar = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: Sparkles, label: "Matches" },
  { icon: MessageSquare, label: "Messages" },
  { icon: Bookmark, label: "Shortlist" },
  { icon: Megaphone, label: "Campaigns" },
  { icon: BarChart3, label: "Analytics" },
  { icon: Settings, label: "Settings" },
];

const stats = [
  { label: "New matches", value: "24", delta: "+12%" },
  { label: "Active conversations", value: "7", delta: "+3" },
  { label: "Profile views", value: "156", delta: "+18%" },
  { label: "Match rate", value: "78%", delta: "+5%" },
];

const matches = [
  { name: "Natural Lab", score: 94, category: "Clean beauty" },
  { name: "Viva Collective", score: 91, category: "Lifestyle" },
  { name: "Funkie", score: 87, category: "F&B" },
  { name: "Orbit Goods", score: 23, category: "Retail", accent: "secondary" as const },
];

export function DashboardPreview() {
  return (
    <div className="relative w-full max-w-[640px]">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
        <div className="flex min-h-[420px]">
          <aside className="hidden w-[72px] shrink-0 flex-col items-center gap-1 border-r border-border bg-[#f8faf9] py-4 sm:flex">
            <img src="/icon.png" alt="" className="mb-3 h-7 w-7 object-contain" />
            {sidebar.map(({ icon: Icon, label, active }) => (
              <div
                key={label}
                title={label}
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  active ? "bg-primary/12 text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon size={18} />
              </div>
            ))}
          </aside>

          <div className="flex-1 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-base font-semibold text-foreground">
                  Good morning, Juli & Kledi LTD. <span aria-hidden>👋</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Here&apos;s your partnership overview today
                </p>
              </div>
              <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary sm:flex">
                O
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-background px-3 py-2.5"
                >
                  <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-lg font-bold text-foreground">{stat.value}</span>
                    <span className="text-[10px] font-semibold text-primary">{stat.delta}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-xl border border-border bg-background p-3.5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Top brand matches</h3>
                  <span className="text-[11px] font-medium text-primary">View all</span>
                </div>
                <ul className="space-y-2.5">
                  {matches.map((match) => {
                    const isSecondary = match.accent === "secondary";
                    return (
                    <li key={match.name} className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold ${
                          isSecondary
                            ? "bg-secondary/10 text-secondary"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {match.name.slice(0, 1)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold">{match.name}</p>
                          <span
                            className={`text-[11px] font-bold ${
                              isSecondary ? "text-secondary" : "text-foreground"
                            }`}
                          >
                            {match.score}%
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${
                              isSecondary ? "bg-secondary" : "bg-primary"
                            }`}
                            style={{ width: `${match.score}%` }}
                          />
                        </div>
                      </div>
                    </li>
                    );
                  })}
                </ul>
              </div>

              <div className="grid gap-3">
                <div className="rounded-xl border border-border bg-background p-3.5">
                  <h3 className="text-sm font-semibold">Partnership pipeline</h3>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative grid h-20 w-20 place-items-center">
                      <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="4"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#06A397"
                          strokeWidth="4"
                          strokeDasharray="65 100"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-sm font-bold">65%</span>
                    </div>
                    <div className="space-y-1 text-[11px] text-muted-foreground">
                      <p>
                        <span className="mr-1 inline-block h-2 w-2 rounded-full bg-primary" />
                        In progress
                      </p>
                      <p>
                        <span className="mr-1 inline-block h-2 w-2 rounded-full bg-secondary" />
                        Negotiation
                      </p>
                      <p>
                        <span className="mr-1 inline-block h-2 w-2 rounded-full bg-muted-foreground" />
                        Closed
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-background p-3.5">
                  <h3 className="text-sm font-semibold">Match rate over time</h3>
                  <svg viewBox="0 0 160 56" className="mt-2 h-14 w-full">
                    <defs>
                      <linearGradient id="rateFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06A397" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#06A397" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 42 C20 38, 28 28, 42 30 C56 32, 64 18, 80 20 C96 22, 108 12, 124 14 C140 16, 148 8, 160 10 L160 56 L0 56 Z"
                      fill="url(#rateFill)"
                    />
                    <path
                      d="M0 42 C20 38, 28 28, 42 30 C56 32, 64 18, 80 20 C96 22, 108 12, 124 14 C140 16, 148 8, 160 10"
                      fill="none"
                      stroke="#06A397"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
