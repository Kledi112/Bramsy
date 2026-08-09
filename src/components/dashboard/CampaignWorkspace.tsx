import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Link2,
  Mail,
  Monitor,
  Package,
  QrCode,
  Wrench,
} from "lucide-react";
import { UserAccountMenu } from "@/components/dashboard/UserAccountMenu";
import {
  campaignIdFromTitle,
  visibilityRotationLabel,
  workspaceRecommendationSummaries,
} from "@/content/campaignGuidelines";
import {
  channelIdsFromCampaignLabels,
  relevantToolModules,
} from "@/content/campaignToolsGuide";
import type {
  Campaign,
  CampaignStatus,
  PartnerLogo,
  TaskStatus,
  WorkspaceAsset,
  WorkspaceTask,
} from "@/lib/campaigns";
import { PRIMARY_CTA, TASK_STATUS_LABEL, campaignBrandColumns, creativeMaterialAssets } from "@/lib/campaigns";
import {
  ACTIVATION_CHANNEL_OPTIONS,
  availableChannels,
  availableScales,
  CAMPAIGN_OPTIONS,
  FIT_LABEL,
  PARTNERSHIP_SCALE_OPTIONS,
  type ActivationChannelId,
  type CampaignId,
  type FitLevel,
  type PartnershipScaleId,
} from "@/lib/partnershipMatrices";
import { cn } from "@/lib/utils";

type TabId = "overview" | "setup" | "tools" | "performance" | "activity";

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "setup", label: "Setup" },
  { id: "tools", label: "Tools" },
  { id: "performance", label: "Performance" },
  { id: "activity", label: "Activity" },
];

const STATUS_LABEL: Record<CampaignStatus, string> = {
  "setting-up": "Setting up",
  "ready-to-launch": "Ready to launch",
  live: "Live",
  completed: "Completed",
};

const panel = "rounded-2xl border border-black/10 bg-transparent";
const wellTeal =
  "rounded-2xl bg-[#cfece9] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5),inset_0_1px_2px_rgb(6_163_151_/_0.12)]";

type EditableCampaignConfig = {
  campaignId: CampaignId;
  typeTitle: string;
  scaleId: PartnershipScaleId;
  scaleLabel: string;
  channelIds: ActivationChannelId[];
  channelLabels: string[];
  objective: string;
};

type CampaignWorkspaceProps = {
  campaign: Campaign;
  userName: string;
  userAvatarUrl?: string | null;
};

const SETUP_STEPS = [
  { id: "reconfirm", label: "Reconfirm setup" },
  { id: "recommend", label: "Recommendations" },
  { id: "configure", label: "Audience & activation" },
  { id: "materials", label: "Materials" },
  { id: "tracking", label: "Tracking" },
  { id: "plan", label: "Plan launch" },
  { id: "check", label: "Launch check" },
] as const;

type SetupStepId = (typeof SETUP_STEPS)[number]["id"];

const CHANNEL_PLACEMENTS: Record<ActivationChannelId, string[]> = {
  email: [
    "Newsletter",
    "Post-purchase email",
    "Reactivation email",
    "Dedicated partner email",
    "Other",
  ],
  website: [
    "Homepage",
    "Product page",
    "Cart / checkout",
    "Post-purchase / thank-you page",
    "Popup",
    "Recommendation section",
    "Dedicated landing page",
    "Other",
  ],
  social: ["Feed post", "Story", "Reel / video", "Profile / bio link", "Other"],
  paid: ["Meta", "Google", "TikTok", "YouTube", "Other"],
  "post-purchase": [
    "Post-purchase email",
    "Post-purchase thank-you page",
    "Order confirmation experience",
    "Other",
  ],
  loyalty: [
    "Loyalty dashboard",
    "Rewards area",
    "Customer account",
    "Member offer",
    "Other",
  ],
  packaging: [
    "Packaging insert",
    "Product packaging",
    "Printed partner card",
    "QR code",
    "Other",
  ],
  other: ["Partner event", "In-store activation", "Affiliate / referral", "Other"],
};

export function CampaignWorkspace({
  campaign,
  userName,
  userAvatarUrl = null,
}: CampaignWorkspaceProps) {
  const [tab, setTab] = useState<TabId>("overview");
  const [config, setConfig] = useState<EditableCampaignConfig>(() =>
    configFromCampaign(campaign),
  );
  const [setupStep, setSetupStep] = useState<SetupStepId>(() =>
    initialSetupStep(campaign),
  );
  const [showAllTasks, setShowAllTasks] = useState(false);

  useEffect(() => {
    setConfig(configFromCampaign(campaign));
    setSetupStep(initialSetupStep(campaign));
    setTab("overview");
    setShowAllTasks(false);
  }, [campaign.id]);

  const ws = campaign.workspace;
  const isLive = campaign.status === "live";
  const isCompleted = campaign.status === "completed";
  const isLocked = isLive || isCompleted;
  const showJourneyStepper =
    campaign.status === "setting-up" ||
    campaign.status === "ready-to-launch";
  const visibleTabs = isCompleted
    ? TABS.filter((item) => item.id !== "tools")
    : TABS;

  useEffect(() => {
    if (isCompleted && tab === "tools") {
      setTab("overview");
    }
  }, [isCompleted, tab]);

  const openSetup = () => setTab("setup");

  const displayCampaign: Campaign = {
    ...campaign,
    type: config.typeTitle,
    workspace: {
      ...ws,
      scaleLabel: config.scaleLabel,
      objective: config.objective,
      yourChannels: config.channelLabels,
      partnerChannels: config.channelLabels,
    },
  };

  return (
    <div className="flex w-full flex-col gap-5 pb-16 md:min-h-0 md:flex-1 md:pb-6">
      <WorkspaceHeader
        campaign={displayCampaign}
        userName={userName}
        userAvatarUrl={userAvatarUrl}
        onPrimaryAction={
          campaign.status === "setting-up" ? openSetup : undefined
        }
      />

      {showJourneyStepper ? (
        <ProgressStepper steps={displayCampaign.workspace.progressSteps} />
      ) : null}

      <div
        className="scrollbar-hide flex min-h-10 shrink-0 items-end gap-x-5 overflow-x-auto border-b border-black/10"
        role="tablist"
        aria-label="Workspace sections"
      >
        {visibleTabs.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.id)}
              className={cn(
                "-mb-px shrink-0 border-b-2 pb-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
                selected
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "overview" ? (
        <OverviewTab
          campaign={displayCampaign}
          config={config}
          isLocked={isLocked}
          onConfigChange={setConfig}
          onOpenSetup={() => setTab("setup")}
          onOpenActivity={() => setTab("activity")}
          showAllTasks={showAllTasks}
          onToggleTasks={() => setShowAllTasks((v) => !v)}
        />
      ) : null}
      {tab === "setup" ? (
        <SetupTab
          campaign={displayCampaign}
          config={config}
          isLocked={isLocked}
          setupStep={setupStep}
          onSetupStepChange={setSetupStep}
          onConfigChange={setConfig}
        />
      ) : null}
      {tab === "tools" && !isCompleted ? (
        <ToolsTab campaign={displayCampaign} />
      ) : null}
      {tab === "performance" ? (
        <PerformanceTab
          campaign={displayCampaign}
          isLive={isLive || isCompleted}
        />
      ) : null}
      {tab === "activity" ? <ActivityTab campaign={displayCampaign} /> : null}
    </div>
  );
}

function WorkspaceHeader({
  campaign,
  userName,
  userAvatarUrl,
  onPrimaryAction,
}: {
  campaign: Campaign;
  userName: string;
  userAvatarUrl?: string | null;
  onPrimaryAction?: () => void;
}) {
  const ws = campaign.workspace;
  const cta = PRIMARY_CTA[campaign.status];
  const timing =
    campaign.status === "live" && ws.daysRemaining != null
      ? `Live · ${ws.daysRemaining} days remaining`
      : null;

  return (
    <div>
      <Link
        to="/dashboard/active-campaigns"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft size={14} />
        Active campaigns
      </Link>

      <header className="mt-3 flex flex-col gap-4 md:flex-row md:flex-wrap md:items-start md:justify-between">
        <div className="flex items-start justify-between gap-3 md:contents">
          <div className="flex min-w-0 items-start gap-3">
            <OverlappingLogos logos={campaign.logos} />
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:truncate sm:text-2xl md:text-3xl">
                {campaign.type}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {campaign.partnerLabel}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                {ws.scaleLabel} · {ws.market} · {ws.startDate} → {ws.endDate}
              </p>
              {timing ? (
                <p className="mt-1 text-xs font-semibold text-primary">{timing}</p>
              ) : null}
            </div>
          </div>
          <div className="md:hidden">
            <UserAccountMenu
              name={userName}
              avatarUrl={userAvatarUrl}
              avatarClassName="h-9 w-9 text-sm"
            />
          </div>
        </div>

        <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center md:shrink-0">
          {!(
            campaign.status === "live" && campaign.workspace.daysRemaining != null
          ) ? (
            <div className="self-start">
              <StatusPill status={campaign.status} />
            </div>
          ) : null}
          <Link
            to="/dashboard/campaigns/$campaignId/guideline"
            params={{ campaignId: campaign.id }}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-primary/10 sm:w-auto"
          >
            <BookOpen size={14} className="opacity-80" />
            Campaign guideline
          </Link>
          {campaign.status === "setting-up" ||
          campaign.status === "ready-to-launch" ? (
            <button
              type="button"
              onClick={onPrimaryAction}
              className={cn(
                "w-full rounded-full px-5 py-2.5 text-sm font-semibold transition sm:w-auto",
                campaign.status === "ready-to-launch"
                  ? "bg-secondary text-secondary-foreground hover:opacity-90"
                  : "bg-primary text-primary-foreground hover:bg-[#058a80]",
              )}
            >
              {cta}
            </button>
          ) : null}
          <button
            type="button"
            className="w-full rounded-full border border-black/10 px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-black/20 sm:w-auto"
          >
            {campaign.logos.length > 2 ? "Message partners" : "Message partner"}
          </button>
          <div className="hidden md:block">
            <UserAccountMenu
              name={userName}
              avatarUrl={userAvatarUrl}
              avatarClassName="h-10 w-10 text-sm"
            />
          </div>
        </div>
      </header>
    </div>
  );
}

function ProgressStepper({
  steps,
}: {
  steps: Campaign["workspace"]["progressSteps"];
}) {
  const currentIndex = Math.max(
    0,
    steps.findIndex((step) => step.state === "current"),
  );
  const current = steps[currentIndex] ?? steps[0];

  return (
    <div className="border-b border-black/10 pb-5">
      <div className="sm:hidden">
        <div className="flex items-center gap-1.5">
          {steps.map((step) => {
            const done = step.state === "done";
            const isCurrent = step.state === "current";
            return (
              <div
                key={step.id}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  done || isCurrent ? "bg-primary" : "bg-black/10",
                  isCurrent && "ring-2 ring-primary/30",
                )}
                aria-hidden
              />
            );
          })}
        </div>
        <p className="mt-2.5 text-sm font-semibold text-foreground">
          Step {currentIndex + 1} of {steps.length}
          {current ? (
            <span className="font-medium text-muted-foreground">
              {" "}
              · {current.label}
            </span>
          ) : null}
        </p>
      </div>

      <ol className="hidden items-start gap-x-0 sm:flex sm:flex-wrap lg:flex-nowrap">
        {steps.map((step, index) => {
          const done = step.state === "done";
          const isCurrent = step.state === "current";
          return (
            <li
              key={step.id}
              className="flex min-w-0 flex-1 items-start gap-1 sm:min-w-[5.5rem]"
            >
              <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                <div
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                    done && "bg-primary text-primary-foreground",
                    isCurrent && "bg-primary/15 text-primary ring-2 ring-primary",
                    !done &&
                      !isCurrent &&
                      "border border-black/15 bg-transparent text-muted-foreground",
                  )}
                >
                  {done ? <Check size={14} strokeWidth={2.5} /> : index + 1}
                </div>
                <p
                  className={cn(
                    "mt-2 text-xs leading-snug font-semibold",
                    isCurrent ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {step.label}
                </p>
              </div>
              {index < steps.length - 1 ? (
                <div
                  className={cn(
                    "mt-3.5 h-px flex-[0.35]",
                    done ? "bg-primary/50" : "bg-black/10",
                  )}
                  aria-hidden
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function OverviewTab({
  campaign,
  config,
  isLocked,
  onConfigChange,
  onOpenSetup,
  onOpenActivity,
  showAllTasks,
  onToggleTasks,
}: {
  campaign: Campaign;
  config: EditableCampaignConfig;
  isLocked: boolean;
  onConfigChange: (next: EditableCampaignConfig) => void;
  onOpenSetup: () => void;
  onOpenActivity: () => void;
  showAllTasks: boolean;
  onToggleTasks: () => void;
}) {
  const ws = campaign.workspace;
  const isCompleted = campaign.status === "completed";
  const isLiveLike =
    campaign.status === "live" || campaign.status === "completed";
  const yourOpen = ws.yourTasks.filter((t) => t.status !== "complete");
  const partnerOpen = [
    ...ws.partnerTasks,
    ...(ws.partner2Tasks ?? []),
  ].filter((t) => t.status !== "complete");
  const brandColumns = campaignBrandColumns(campaign);
  const multiBrand = brandColumns.length > 2;

  return (
    <div className="flex flex-col gap-5">
      {isCompleted ? (
        <div className={cn("px-5 py-4", wellTeal)}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
            Campaign completed
          </p>
          <p className="mt-1.5 text-sm font-semibold text-foreground">
            {ws.yourNextStep}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Review results below, then grow the partnership with another
            campaign.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className={cn("px-4 py-3.5", wellTeal)}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
              Your next step
            </p>
            <button
              type="button"
              onClick={
                campaign.status === "setting-up" ? onOpenSetup : undefined
              }
              className="mt-1.5 inline-flex max-w-full items-start gap-1 text-left text-sm font-semibold text-foreground hover:underline"
            >
              <span className="min-w-0">{ws.yourNextStep}</span>
              <ArrowRight size={14} className="mt-0.5 shrink-0 opacity-70" />
            </button>
          </div>
          <div className={cn("px-4 py-3.5", panel)}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {multiBrand ? "Waiting for partners" : "Waiting for partner"}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-foreground">
              {ws.waitingForPartner ??
                (multiBrand
                  ? "Nothing blocked — partners are up to date."
                  : "Nothing blocked — partner is up to date.")}
            </p>
          </div>
        </div>
      )}

      <PartnershipHealthCard campaign={campaign} />

      {isLiveLike ? (
        <div>
          <h2 className="mb-2 text-lg font-bold tracking-tight">
            {isCompleted ? "Campaign results" : "Performance"}
          </h2>
          <KpiStrip campaign={campaign} />
        </div>
      ) : null}

      {isCompleted && ws.partnershipInsights ? (
        <PartnershipInsightsCard insights={ws.partnershipInsights} />
      ) : null}

      {isCompleted ? <CreateAnotherCampaignCard campaign={campaign} /> : null}

      {isLiveLike ? (
        <LiveActivations
          channels={config.channelLabels}
          title={isCompleted ? "Activations used" : "Live activations"}
        />
      ) : null}

      <section>
        <div className="grid gap-4 sm:grid-cols-2">
          <CompactTaskBlock
            title="Your tasks"
            tasks={yourOpen}
            preview={!showAllTasks}
          />
          <CompactTaskBlock
            title={multiBrand ? "Partner tasks" : "Partner tasks"}
            tasks={partnerOpen}
            preview={!showAllTasks}
          />
        </div>
        <button
          type="button"
          onClick={onToggleTasks}
          className="mt-3 text-sm font-semibold text-primary hover:underline"
        >
          {showAllTasks ? "Hide task details" : "View all tasks"}
        </button>
        {showAllTasks ? (
          <div
            className={cn(
              "mt-4 grid gap-5 border-t border-black/10 pt-4",
              multiBrand ? "lg:grid-cols-3" : "lg:grid-cols-2 lg:gap-0",
            )}
          >
            {brandColumns.map((column, index) => (
              <BrandTaskColumn
                key={column.name}
                title={column.title}
                brandName={column.name}
                tasks={column.tasks}
                className={cn(
                  !multiBrand &&
                    index === 0 &&
                    "lg:border-r lg:border-black/10 lg:pr-6",
                  !multiBrand && index === 1 && "lg:pl-6",
                  multiBrand &&
                    index < brandColumns.length - 1 &&
                    "lg:border-r lg:border-black/10 lg:pr-5",
                  multiBrand && index > 0 && "lg:pl-5",
                )}
              />
            ))}
          </div>
        ) : null}
      </section>

      {campaign.status === "ready-to-launch" ? (
        <LaunchReadiness campaign={campaign} onContinueSetup={onOpenSetup} />
      ) : null}

      <CampaignDetailsSummary
        campaign={campaign}
        config={config}
        isLocked={isLocked}
        onConfigChange={onConfigChange}
        onOpenSetup={onOpenSetup}
      />

      <RecentActivityPreview
        campaign={campaign}
        onOpenActivity={onOpenActivity}
      />
    </div>
  );
}

function PartnershipHealthCard({ campaign }: { campaign: Campaign }) {
  const health = campaign.workspace.partnershipHealth;
  if (!health) return null;

  return (
    <section className={cn("px-5 py-4", panel)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Partnership health
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{health.reason}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold tracking-tight tabular-nums text-foreground">
            {health.score.toFixed(1)}
            <span className="text-base font-semibold text-muted-foreground">
              {" "}
              / 10
            </span>
          </p>
          <p
            className={cn(
              "text-sm font-semibold",
              health.label === "Healthy" && "text-primary",
              health.label === "Needs attention" && "text-secondary",
              health.label === "At risk" && "text-destructive",
            )}
          >
            {health.label}
          </p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10">
        <div
          className={cn(
            "h-full rounded-full",
            health.label === "Healthy" && "bg-primary",
            health.label === "Needs attention" && "bg-secondary",
            health.label === "At risk" && "bg-destructive",
          )}
          style={{ width: `${Math.min(100, (health.score / 10) * 100)}%` }}
        />
      </div>
    </section>
  );
}

function PartnershipInsightsCard({
  insights,
}: {
  insights: NonNullable<Campaign["workspace"]["partnershipInsights"]>;
}) {
  const rows = [
    { label: "Best performing channel", value: insights.bestChannel },
    { label: "Best performing asset", value: insights.bestAsset },
    { label: "Best performing activation", value: insights.bestActivation },
    { label: "Audience response", value: insights.audienceResponse },
    { label: "Campaign health", value: insights.healthSummary },
  ];

  return (
    <section className={cn("px-5 py-4 sm:px-6", panel)}>
      <h2 className="text-lg font-bold tracking-tight">Partnership insights</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        What worked in this campaign — use it to plan the next one.
      </p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{row.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function CreateAnotherCampaignCard({ campaign }: { campaign: Campaign }) {
  const partnerName =
    campaign.logos[1]?.name ?? campaign.partnerLabel.split("×")[1]?.trim();

  return (
    <section className={cn("px-5 py-4 sm:px-6", wellTeal)}>
      <h2 className="text-lg font-bold tracking-tight">
        Create another campaign
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Continue the growth loop with this partnership or find a new one.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-[#058a80]"
        >
          With {partnerName}
          <ArrowRight size={14} className="ml-1.5 inline opacity-80" />
        </button>
        <Link
          to="/dashboard/find-a-partner"
          className="rounded-full border border-black/10 bg-white/50 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-black/20"
        >
          Find another partner
        </Link>
      </div>
    </section>
  );
}

function LiveActivations({
  channels,
  title = "Live activations",
}: {
  channels: string[];
  title?: string;
}) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold tracking-tight">{title}</h2>
      <div className="flex flex-wrap gap-2">
        {channels.map((channel) => (
          <span
            key={channel}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
          >
            <Check size={12} strokeWidth={3} />
            {channel}
          </span>
        ))}
      </div>
    </section>
  );
}

function CompactTaskBlock({
  title,
  tasks,
  preview,
}: {
  title: string;
  tasks: WorkspaceTask[];
  preview: boolean;
}) {
  const shown = preview ? tasks.slice(0, 1) : tasks;

  return (
    <div className={cn("px-4 py-3.5", panel)}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-bold tracking-tight">{title}</h3>
        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
          {tasks.length} remaining
        </span>
      </div>
      {tasks.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">All caught up.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {shown.map((task) => (
            <li key={task.id} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-black/20" />
              <span className="font-medium text-foreground">{task.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BrandTaskColumn({
  title,
  brandName,
  tasks,
  className,
}: {
  title: string;
  brandName: string;
  tasks: WorkspaceTask[];
  className?: string;
}) {
  return (
    <section className={cn("min-w-0", className)}>
      <h3 className="text-sm font-bold tracking-tight">{title}</h3>
      <p className="text-xs text-muted-foreground">{brandName}</p>
      <ul className="mt-2 divide-y divide-black/10">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center justify-between gap-3 py-2.5"
          >
            <p className="min-w-0 truncate text-sm">{task.label}</p>
            <TaskStatusPill status={task.status} compact />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecentActivityPreview({
  campaign,
  onOpenActivity,
}: {
  campaign: Campaign;
  onOpenActivity: () => void;
}) {
  const items = campaign.workspace.activity.slice(0, 3);
  if (items.length === 0) return null;

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight">Recent activity</h2>
        <button
          type="button"
          onClick={onOpenActivity}
          className="text-sm font-semibold text-primary hover:underline"
        >
          View activity
        </button>
      </div>
      <ul className="divide-y divide-black/10">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-3 py-2.5"
          >
            <p className="text-sm font-medium">{item.label}</p>
            <span className="shrink-0 text-xs text-muted-foreground">
              {item.when}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CampaignDetailsSummary({
  campaign,
  config,
  isLocked,
  onConfigChange,
  onOpenSetup,
}: {
  campaign: Campaign;
  config: EditableCampaignConfig;
  isLocked: boolean;
  onConfigChange: (next: EditableCampaignConfig) => void;
  onOpenSetup: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ws = campaign.workspace;

  const rows = [
    { label: "Campaign objective", value: config.objective },
    { label: "Activation channels", value: config.channelLabels.join(" · ") },
    { label: "Partnership scale", value: config.scaleLabel },
    { label: "Target market", value: ws.market },
    { label: "Target audience", value: ws.audience },
    { label: "Campaign dates", value: `${ws.startDate} → ${ws.endDate}` },
  ];

  return (
    <section className={panel}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left sm:px-6"
        aria-expanded={open}
      >
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Campaign setup summary
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {isLocked
              ? "Strategic setup is locked while the campaign is live."
              : "Inherited from the opportunity — flexible before launch."}
          </p>
        </div>
        <ChevronDown
          size={18}
          className={cn(
            "shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div className="border-t border-black/10 px-5 pb-5 pt-4 sm:px-6">
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((row) => (
              <div key={row.label} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{row.label}</dt>
                <dd className="mt-0.5 text-sm font-semibold">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            {isLocked ? (
              <p className="text-xs text-muted-foreground">
                To change campaign type, scale or activation structure, create a
                new campaign.
              </p>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenSetup}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Continue setup
                </button>
                <ChangeCampaignInline
                  config={config}
                  onApply={onConfigChange}
                />
              </>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function ChangeCampaignInline({
  config,
  onApply,
}: {
  config: EditableCampaignConfig;
  onApply: (next: EditableCampaignConfig) => void;
}) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-semibold text-primary hover:underline"
      >
        Change campaign
      </button>
    );
  }
  return (
    <div className="w-full">
      <ChangeCampaignPanel
        config={config}
        onApply={(next) => {
          onApply(next);
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}

function SetupTab({
  campaign,
  config,
  isLocked,
  setupStep,
  onSetupStepChange,
  onConfigChange,
}: {
  campaign: Campaign;
  config: EditableCampaignConfig;
  isLocked: boolean;
  setupStep: SetupStepId;
  onSetupStepChange: (step: SetupStepId) => void;
  onConfigChange: (next: EditableCampaignConfig) => void;
}) {
  if (isLocked) {
    const isCompleted = campaign.status === "completed";
    return (
      <section className={cn("px-5 py-6", wellTeal)}>
        <h2 className="text-lg font-bold tracking-tight">
          {isCompleted ? "Campaign is over" : "Campaign is live"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {isCompleted
            ? "This campaign has ended. Campaign type, partnership scale and activation structure stay locked for consistent measurement and reporting."
            : "Campaign type, partnership scale and activation structure are now locked to preserve consistent measurement and partnership reporting."}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          {isCompleted
            ? "Review results on Overview or Performance, then create another campaign with this partner or find a new one."
            : "You can still update creatives, replace assets, add tracking, or pause an individual activation where practical. For a major strategic change, create a new campaign."}
        </p>
      </section>
    );
  }

  const stepIndex = SETUP_STEPS.findIndex((s) => s.id === setupStep);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        Adjust setup before launch. Type, scale and activation lock once live.{" "}
        <ViewGuidelineLink campaignId={campaign.id} />
      </p>

      <div className="relative sm:static">
        <div className="scrollbar-hide -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
          {SETUP_STEPS.map((step, index) => (
            <button
              key={step.id}
              type="button"
              onClick={() => onSetupStepChange(step.id)}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                setupStep === step.id
                  ? "bg-primary text-primary-foreground"
                  : index < stepIndex
                    ? "bg-primary/15 text-primary"
                    : "border border-black/10 text-muted-foreground hover:text-foreground",
              )}
            >
              {index + 1}. {step.label}
            </button>
          ))}
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#eceff3] to-transparent sm:hidden"
          aria-hidden
        />
      </div>

      {setupStep === "reconfirm" ? (
        <ReconfirmStep
          campaign={campaign}
          config={config}
          onConfigChange={onConfigChange}
          onNext={() => onSetupStepChange("recommend")}
        />
      ) : null}
      {setupStep === "recommend" ? (
        <RecommendationsStep
          campaignId={campaign.id}
          config={config}
          onNext={() => onSetupStepChange("configure")}
          onBack={() => onSetupStepChange("reconfirm")}
        />
      ) : null}
      {setupStep === "configure" ? (
        <ConfigureStep
          campaignId={campaign.id}
          config={config}
          onNext={() => onSetupStepChange("materials")}
          onBack={() => onSetupStepChange("recommend")}
        />
      ) : null}
      {setupStep === "materials" ? (
        <MaterialsStep
          campaign={campaign}
          onNext={() => onSetupStepChange("tracking")}
          onBack={() => onSetupStepChange("configure")}
        />
      ) : null}
      {setupStep === "tracking" ? (
        <TrackingSetupStep
          campaign={campaign}
          onNext={() => onSetupStepChange("plan")}
          onBack={() => onSetupStepChange("materials")}
        />
      ) : null}
      {setupStep === "plan" ? (
        <PlanLaunchStep
          campaign={campaign}
          onNext={() => onSetupStepChange("check")}
          onBack={() => onSetupStepChange("tracking")}
        />
      ) : null}
      {setupStep === "check" ? (
        <LaunchReadiness
          campaign={campaign}
          onContinueSetup={() => onSetupStepChange("materials")}
        />
      ) : null}
    </div>
  );
}

function ReconfirmStep({
  campaign,
  config,
  onConfigChange,
  onNext,
}: {
  campaign: Campaign;
  config: EditableCampaignConfig;
  onConfigChange: (next: EditableCampaignConfig) => void;
  onNext: () => void;
}) {
  const ws = campaign.workspace;
  const [changing, setChanging] = useState(false);

  return (
    <section className={cn("px-5 py-4 sm:px-6", panel)}>
      <h2 className="text-lg font-bold tracking-tight">
        Reconfirm campaign setup
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Confirm type, scale and channels before continuing.{" "}
        <ViewGuidelineLink campaignId={campaign.id} hash="objective" />
      </p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Campaign", config.typeTitle],
          ["Scale", config.scaleLabel],
          ["Activation channels", config.channelLabels.join(" · ")],
          ["Market", ws.market],
          ["Target audience", ws.audience],
          ["Campaign dates", `${ws.startDate} → ${ws.endDate}`],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setChanging((v) => !v)}
          className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold hover:border-black/20"
        >
          {changing ? "Cancel" : "Change campaign"}
        </button>
        <button
          type="button"
          onClick={onNext}
          className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-[#058a80]"
        >
          Confirm & continue
          <ArrowRight size={14} className="ml-1.5 inline opacity-80" />
        </button>
      </div>

      {changing ? (
        <div className="mt-4">
          <ChangeCampaignPanel
            config={config}
            onApply={(next) => {
              onConfigChange(next);
              setChanging(false);
            }}
            onCancel={() => setChanging(false)}
          />
        </div>
      ) : null}
    </section>
  );
}

function RecommendationsStep({
  campaignId,
  config,
  onNext,
  onBack,
}: {
  campaignId: string;
  config: EditableCampaignConfig;
  onNext: () => void;
  onBack: () => void;
}) {
  const tips = workspaceRecommendationSummaries(config.campaignId);
  const rotation = visibilityRotationLabel(config.scaleId);

  return (
    <section className={cn("px-5 py-4 sm:px-6", wellTeal)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight">Recommended setup</h2>
        <ViewGuidelineLink campaignId={campaignId} hash="recommended-setup" />
      </div>
      <ul className="mt-4 space-y-2">
        {tips.map((tip) => (
          <li key={tip} className="flex items-start gap-2 text-sm">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            {tip}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        <span className="font-semibold">Visibility rotation:</span> {rotation}
      </p>
      <StepNav onBack={onBack} onNext={onNext} nextLabel="Continue" />
    </section>
  );
}

function ConfigureStep({
  campaignId,
  config,
  onNext,
  onBack,
}: {
  campaignId: string;
  config: EditableCampaignConfig;
  onNext: () => void;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const rotation = visibilityRotationLabel(config.scaleId);

  return (
    <section className={cn("px-5 py-4 sm:px-6", panel)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Audience & activation details
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Select placements for your channels.
          </p>
        </div>
        <ViewGuidelineLink campaignId={campaignId} hash="audience" />
      </div>

      <div className="mt-4 space-y-5">
        {config.channelIds.map((channelId) => {
          const placements = CHANNEL_PLACEMENTS[channelId] ?? ["Other"];
          const label = channelLabel(channelId);
          const picked = selected[channelId] ?? [];
          const hint = placementHint(config.campaignId, channelId);

          return (
            <div key={channelId}>
              <h3 className="text-sm font-bold">{label}</h3>
              {hint ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  Suggested: {hint}
                </p>
              ) : null}
              <div className="mt-2 flex flex-wrap gap-2">
                {placements.map((placement) => {
                  const active = picked.includes(placement);
                  return (
                    <button
                      key={placement}
                      type="button"
                      onClick={() =>
                        setSelected((prev) => {
                          const current = prev[channelId] ?? [];
                          return {
                            ...prev,
                            [channelId]: active
                              ? current.filter((p) => p !== placement)
                              : [...current, placement],
                          };
                        })
                      }
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "border border-black/10 text-foreground hover:border-black/20",
                      )}
                    >
                      {placement}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {config.scaleId !== "two" ? (
        <p className="mt-4 text-sm">
          <span className="font-semibold">Visibility rotation:</span> {rotation}{" "}
          · <ViewGuidelineLink campaignId={campaignId} hash="visibility" />
        </p>
      ) : null}

      <StepNav onBack={onBack} onNext={onNext} nextLabel="Continue" />
    </section>
  );
}

function MaterialsStep({
  campaign,
  onNext,
  onBack,
}: {
  campaign: Campaign;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <section className={cn("px-5 py-4 sm:px-6", panel)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Create & approve materials
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Creatives and copy only — tracking links and QR codes come next.
          </p>
        </div>
        <ViewGuidelineLink campaignId={campaign.id} hash="creative" />
      </div>

      <div
        className={cn(
          "mt-4 grid gap-4",
          campaign.logos.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {campaignBrandColumns(campaign).map((column) => (
          <AssetOwnerColumn
            key={column.name}
            title={column.title}
            name={column.name}
            assets={column.assets}
          />
        ))}
      </div>

      <div className={cn("mt-4 px-4 py-3", wellTeal)}>
        <p className="text-sm font-semibold">Campaign email · Approvals</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Your approval ✓ · Partner approval{" "}
          {campaign.workspace.waitingForPartner ? "○ pending" : "✓"}
        </p>
      </div>

      <StepNav onBack={onBack} onNext={onNext} nextLabel="Continue to tracking" />
    </section>
  );
}

function AssetOwnerColumn({
  title,
  name,
  assets,
}: {
  title: string;
  name: string;
  assets: WorkspaceAsset[];
}) {
  return (
    <div>
      <h3 className="text-sm font-bold">{title}</h3>
      <p className="text-xs text-muted-foreground">{name}</p>
      <ul className="mt-2 space-y-1.5">
        {assets.map((asset) => (
          <li
            key={asset.id}
            className="flex items-center justify-between gap-2 text-sm"
          >
            <span className="min-w-0 truncate">{asset.label}</span>
            <TaskStatusPill status={asset.status} compact />
          </li>
        ))}
      </ul>
    </div>
  );
}

function TrackingSetupStep({
  campaign,
  onNext,
  onBack,
}: {
  campaign: Campaign;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <section className={cn("px-5 py-4 sm:px-6", panel)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Connect your campaign tracking
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            After materials: paste destination → generate Bramsy link → test →
            attach to asset (QR from the link when needed).
          </p>
        </div>
        <ViewGuidelineLink campaignId={campaign.id} hash="tracking" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {campaign.workspace.yourChannels.slice(0, 2).map((channel) => (
          <div key={channel} className="rounded-xl border border-black/10 px-4 py-3">
            <p className="text-sm font-semibold">{channel} CTA</p>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              naturallab.com/partner
            </p>
            <button
              type="button"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Generate tracking link
              <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </div>

      {campaign.workspace.trackingLinks.length > 0 ? (
        <div className="mt-4">
          <TrackingCenter campaign={campaign} compact />
        </div>
      ) : null}

      <StepNav onBack={onBack} onNext={onNext} nextLabel="Plan launch" />
    </section>
  );
}

function PlanLaunchStep({
  campaign,
  onNext,
  onBack,
}: {
  campaign: Campaign;
  onNext: () => void;
  onBack: () => void;
}) {
  const ws = campaign.workspace;

  return (
    <section className={cn("px-5 py-4 sm:px-6", panel)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Plan your launch</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirm dates and channel timing.
          </p>
        </div>
        <ViewGuidelineLink campaignId={campaign.id} hash="launch-checklist" />
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">Campaign start</dt>
          <dd className="mt-0.5 text-sm font-semibold">{ws.startDate}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Campaign end</dt>
          <dd className="mt-0.5 text-sm font-semibold">{ws.endDate}</dd>
        </div>
      </dl>

      <ul className="mt-4 divide-y divide-black/10">
        {ws.yourChannels.map((channel) => (
          <li
            key={channel}
            className="flex items-center justify-between gap-3 py-2.5 text-sm"
          >
            <span className="min-w-0 truncate font-medium">{channel}</span>
            <span className="shrink-0 text-muted-foreground">
              {ws.startDate} → {ws.endDate}
            </span>
          </li>
        ))}
      </ul>

      <StepNav onBack={onBack} onNext={onNext} nextLabel="Final check" />
    </section>
  );
}

function StepNav({
  onBack,
  onNext,
  nextLabel,
}: {
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
}) {
  return (
    <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
      <button
        type="button"
        onClick={onBack}
        className="w-full rounded-full border border-black/10 px-4 py-2.5 text-sm font-semibold hover:border-black/20 sm:w-auto"
      >
        Back
      </button>
      <button
        type="button"
        onClick={onNext}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-[#058a80] sm:w-auto"
      >
        {nextLabel}
        <ArrowRight size={14} className="opacity-80" />
      </button>
    </div>
  );
}

function ChangeCampaignPanel({
  config,
  onApply,
  onCancel,
}: {
  config: EditableCampaignConfig;
  onApply: (next: EditableCampaignConfig) => void;
  onCancel: () => void;
}) {
  const [campaignId, setCampaignId] = useState<CampaignId>(config.campaignId);
  const [scaleId, setScaleId] = useState<PartnershipScaleId>(config.scaleId);
  const [channelIds, setChannelIds] = useState<ActivationChannelId[]>(
    config.channelIds,
  );

  const scales = useMemo(() => availableScales(campaignId), [campaignId]);
  const channels = useMemo(
    () => availableChannels(campaignId, scaleId),
    [campaignId, scaleId],
  );
  const offeredChannelIds = new Set(channels.map((c) => c.id));
  const validSelected = channelIds.filter((id) => offeredChannelIds.has(id));

  const selectCampaign = (nextId: CampaignId) => {
    setCampaignId(nextId);
    const nextScales = availableScales(nextId);
    const nextScale =
      nextScales.find((s) => s.id === scaleId)?.id ?? nextScales[0]?.id ?? "two";
    setScaleId(nextScale);
    const nextChannels = availableChannels(nextId, nextScale);
    const offered = new Set(nextChannels.map((c) => c.id));
    setChannelIds((current) => {
      const kept = current.filter((id) => offered.has(id));
      return kept.length > 0
        ? kept
        : nextChannels.slice(0, 2).map((c) => c.id);
    });
  };

  const selectScale = (nextScale: PartnershipScaleId) => {
    if (!availableScales(campaignId).some((s) => s.id === nextScale)) return;
    setScaleId(nextScale);
    const nextChannels = availableChannels(campaignId, nextScale);
    const offeredIds = new Set(nextChannels.map((c) => c.id));
    setChannelIds((current) => {
      const kept = current.filter((id) => offeredIds.has(id));
      return kept.length > 0
        ? kept
        : nextChannels.slice(0, 2).map((c) => c.id);
    });
  };

  const toggleChannel = (id: ActivationChannelId) => {
    if (!offeredChannelIds.has(id)) return;
    setChannelIds((current) =>
      current.includes(id)
        ? current.filter((c) => c !== id)
        : [...current, id],
    );
  };

  const canApply = validSelected.length > 0;

  return (
    <div className="space-y-4 rounded-xl bg-black/[0.03] px-4 py-4">
      <p className="text-xs text-muted-foreground">
        Only Suggested or Doable combinations are selectable. Not offered stays
        blocked.
      </p>

      <fieldset>
        <legend className="text-sm font-semibold">Campaign type</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {CAMPAIGN_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => selectCampaign(option.id)}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-left transition",
                campaignId === option.id
                  ? "border-primary bg-primary/10"
                  : "border-black/10 hover:border-black/20",
              )}
            >
              <p className="text-sm font-semibold">{option.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {option.description}
              </p>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">Partnership scale</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PARTNERSHIP_SCALE_OPTIONS.map((option) => {
            const fit = scales.find((s) => s.id === option.id)?.fit;
            const offered = Boolean(fit);
            return (
              <button
                key={option.id}
                type="button"
                disabled={!offered}
                onClick={() => selectScale(option.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  scaleId === option.id &&
                    offered &&
                    "bg-primary text-primary-foreground",
                  scaleId !== option.id &&
                    offered &&
                    "border border-black/10 hover:border-black/20",
                  !offered &&
                    "cursor-not-allowed border border-black/5 text-muted-foreground/50 line-through",
                )}
                title={
                  offered
                    ? FIT_LABEL[fit as Exclude<FitLevel, "not-offered">]
                    : "Not offered"
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">Activation channels</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {ACTIVATION_CHANNEL_OPTIONS.map((option) => {
            const fit = channels.find((c) => c.id === option.id)?.fit;
            const offered = Boolean(fit);
            const selected = validSelected.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                disabled={!offered}
                onClick={() => toggleChannel(option.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  selected && offered && "bg-primary text-primary-foreground",
                  !selected &&
                    offered &&
                    "border border-black/10 hover:border-black/20",
                  !offered &&
                    "cursor-not-allowed border border-black/5 text-muted-foreground/50 line-through",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap sm:gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="w-full rounded-full border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-black/20 sm:w-auto"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!canApply}
          onClick={() => {
            if (!canApply) return;
            const option = CAMPAIGN_OPTIONS.find((o) => o.id === campaignId)!;
            const scale = PARTNERSHIP_SCALE_OPTIONS.find(
              (o) => o.id === scaleId,
            )!;
            onApply({
              campaignId,
              typeTitle: option.title,
              scaleId,
              scaleLabel: scale.label,
              channelIds: validSelected,
              channelLabels: validSelected.map(channelLabel),
              objective: option.description,
            });
          }}
          className={cn(
            "w-full rounded-full px-5 py-2.5 text-sm font-semibold sm:w-auto",
            canApply
              ? "bg-primary text-primary-foreground hover:bg-[#058a80]"
              : "cursor-not-allowed bg-black/10 text-muted-foreground",
          )}
        >
          Apply changes
        </button>
      </div>
    </div>
  );
}

function KpiStrip({ campaign }: { campaign: Campaign }) {
  const ws = campaign.workspace;
  const stats = [
    { label: "Reach", value: campaign.audienceReached ?? "—" },
    { label: "Engagement", value: campaign.engagement ?? "—" },
    { label: "Clicks", value: ws.clicks ?? "—" },
    { label: "Visits", value: ws.visits ?? "—" },
    { label: "Scans", value: ws.scans ?? "—" },
  ];

  return (
    <div className="grid grid-cols-2 border-b border-black/10 sm:grid-cols-5">
      {stats.map((stat, index) => {
        const isLast = index === stats.length - 1;
        const oddLast = isLast && stats.length % 2 === 1;
        return (
          <div
            key={stat.label}
            className={cn(
              "px-4 py-3 sm:py-4",
              index < stats.length - 1 && "sm:border-r sm:border-black/10",
              index % 2 === 0 && !isLast && "border-r border-black/10 sm:border-r-0",
              index < stats.length - (oddLast ? 1 : 2) &&
                "border-b border-black/10 sm:border-b-0",
              oddLast && "col-span-2 sm:col-span-1",
            )}
          >
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-xl font-bold tracking-tight tabular-nums sm:text-2xl">
              {stat.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function ChannelPerformance({
  campaign,
  layout = "stack",
}: {
  campaign: Campaign;
  layout?: "row" | "stack";
}) {
  const perf = campaign.workspace.channelPerformance;
  if (!perf) return null;

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold tracking-tight">
        Channel performance
      </h2>
      <div
        className={cn(
          "grid gap-3",
          layout === "row" ? "sm:grid-cols-2" : "grid-cols-1",
        )}
      >
        {perf.emailReached ? (
          <div className={cn("px-4 py-4", panel)}>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail size={16} />
              <span className="text-xs font-semibold">Email</span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {perf.emailReached}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">reached</p>
            {perf.emailDelta ? (
              <p className="mt-2 text-sm font-semibold text-primary">
                {perf.emailDelta} vs last 7 days
              </p>
            ) : null}
          </div>
        ) : null}
        {perf.websiteVisits ? (
          <div className={cn("px-4 py-4", panel)}>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Monitor size={16} />
              <span className="text-xs font-semibold">Website</span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {perf.websiteVisits}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">visits</p>
            {perf.websiteDelta ? (
              <p className="mt-2 text-sm font-semibold text-primary">
                {perf.websiteDelta} vs last 7 days
              </p>
            ) : null}
          </div>
        ) : null}
        {campaign.workspace.scans ? (
          <div className={cn("px-4 py-4", panel)}>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Package size={16} />
              <span className="text-xs font-semibold">Packaging</span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {campaign.workspace.scans}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">scans</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function LaunchReadiness({
  campaign,
  onContinueSetup,
}: {
  campaign: Campaign;
  onContinueSetup?: () => void;
}) {
  const incomplete =
    campaign.workspace.yourTasks.filter((t) => t.status !== "complete")
      .length +
    campaign.workspace.partnerTasks.filter((t) => t.status !== "complete")
      .length;

  const checks = [
    { label: "Campaign setup agreed", done: true },
    { label: "Audience targeting agreed", done: true },
    {
      label: "Materials completed",
      done: creativeMaterialAssets(campaign.workspace.yourAssets).every(
        (a) => a.status === "complete",
      ),
    },
    { label: "Partner approvals completed", done: incomplete === 0 },
    {
      label: "Bramsy tracking links generated",
      done: campaign.workspace.trackingLinks.length > 0,
    },
    {
      label: "Tracking links tested",
      done: campaign.workspace.trackingLinks.length > 0,
    },
    { label: "Launch date agreed", done: true },
  ];

  const missing = checks.filter((c) => !c.done).length;
  const ready = missing === 0;

  return (
    <section className={cn("px-5 py-4", ready ? wellTeal : panel)}>
      <h2 className="text-lg font-bold tracking-tight">
        {ready ? "Ready to launch" : "Campaign not ready"}
      </h2>
      {!ready ? (
        <p className="mt-1 text-sm text-muted-foreground">
          {missing} thing{missing === 1 ? "" : "s"} still need attention.
        </p>
      ) : null}
      <ul className="mt-3 space-y-2">
        {checks.map((check) => (
          <li key={check.label} className="flex items-center gap-2 text-sm">
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full",
                check.done
                  ? "bg-primary text-primary-foreground"
                  : "border border-black/15",
              )}
            >
              {check.done ? <Check size={12} strokeWidth={3} /> : null}
            </span>
            {check.label}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!ready}
          className={cn(
            "rounded-full px-5 py-2.5 text-sm font-semibold transition",
            ready
              ? "bg-secondary text-secondary-foreground hover:opacity-90"
              : "cursor-not-allowed bg-black/10 text-muted-foreground",
          )}
        >
          Launch campaign
          <ArrowRight size={14} className="ml-1.5 inline opacity-70" />
        </button>
        {!ready && onContinueSetup ? (
          <button
            type="button"
            onClick={onContinueSetup}
            className="rounded-full border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-black/20"
          >
            Review
          </button>
        ) : null}
      </div>
    </section>
  );
}

function ToolsTab({ campaign }: { campaign: Campaign }) {
  const type = campaign.type;
  const links = campaign.workspace.trackingLinks;
  const typeId = campaignIdFromTitle(type);
  const channelIds = channelIdsFromCampaignLabels([
    ...campaign.workspace.yourChannels,
    ...campaign.workspace.partnerChannels,
    ...(campaign.workspace.partner2Channels ?? []),
  ]);
  const modules = relevantToolModules(typeId, channelIds);

  return (
    <div className="flex flex-col gap-5">
      <section>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Campaign tools</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Execute and track this campaign.
            </p>
          </div>
          <ViewToolsGuideLink campaignId={campaign.id} />
        </div>
        <div
          className={cn(
            "mt-4 grid gap-3",
            modules.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2",
          )}
        >
          {modules.includes("tracking-links") ? (
            <ToolCard
              icon={<Link2 size={16} />}
              title="Tracking links"
              body="Paste URL → Generate → Test → Attach"
              action="Create link"
            >
              {links[0] ? (
                <div className="mt-3 rounded-xl bg-black/5 px-3 py-2">
                  <p className="truncate font-mono text-[11px]">
                    {links[0].destination}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {links[0].clicks} clicks · {links[0].visits} visits
                  </p>
                </div>
              ) : null}
            </ToolCard>
          ) : null}
          {modules.includes("qr-codes") ? (
            <ToolCard
              icon={<QrCode size={16} />}
              title="QR codes"
              body="Select tracking link → Generate → Test → Attach"
              action="Generate QR"
            />
          ) : null}
          {modules.includes("campaign-assets") ? (
            <ToolCard
              icon={<Copy size={16} />}
              title="Campaign assets"
              body={assetToolsBlurb(type)}
              action="Open assets"
            />
          ) : null}
        </div>
        {type === "Partner bundle" ? <BundleToolsNote /> : null}
        {type === "Partner rewards" ? <RewardsToolsNote /> : null}
        {type === "Customer reactivation" ? <ReactivationToolsNote /> : null}
      </section>
      <SharedAssetsList campaign={campaign} />
      <TrackingCenter campaign={campaign} />
    </div>
  );
}

function SharedAssetsList({ campaign }: { campaign: Campaign }) {
  const groups = campaignBrandColumns(campaign);

  return (
    <section>
      <h2 className="text-lg font-bold tracking-tight">Shared assets</h2>
      <div
        className={cn(
          "mt-3 grid gap-3",
          groups.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {groups.map((group) => (
          <div key={group.name} className={cn("px-4 py-3.5", panel)}>
            <p className="text-sm font-semibold">{group.name}</p>
            <ul className="mt-2 space-y-1.5">
              {group.assets.map((asset) => (
                <li
                  key={asset.id}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="min-w-0 truncate text-muted-foreground">
                    {asset.label}
                  </span>
                  <TaskStatusPill status={asset.status} compact />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function assetToolsBlurb(type: string) {
  if (type === "Partner bundle") {
    return "Products, bundle price, offer and landing page.";
  }
  if (type === "Partner rewards") {
    return "Reward offer, eligibility, codes and expiration.";
  }
  if (type === "Customer reactivation") {
    return "Offer, dormant audience, message and identifiers.";
  }
  return "Email copy, website copy, images, offer and landing page.";
}

function BundleToolsNote() {
  return (
    <div className={cn("mt-3 grid gap-3 px-5 py-4 sm:grid-cols-3", panel)}>
      {[
        ["Bundle name", "Natural Lab × Grove Home kit"],
        ["Bundle price", "€48"],
        ["Availability", "In stock · DE"],
      ].map(([label, value]) => (
        <div key={label}>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-0.5 text-sm font-semibold">{value}</p>
        </div>
      ))}
    </div>
  );
}

function RewardsToolsNote() {
  return (
    <div className={cn("mt-3 grid gap-3 px-5 py-4 sm:grid-cols-3", panel)}>
      {[
        ["Reward type", "Gift / discount code"],
        ["Eligibility", "Loyalty members"],
        ["Expiration", "30 Sep 2026"],
      ].map(([label, value]) => (
        <div key={label}>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-0.5 text-sm font-semibold">{value}</p>
        </div>
      ))}
    </div>
  );
}

function ReactivationToolsNote() {
  return (
    <div className={cn("mt-3 grid gap-3 px-5 py-4 sm:grid-cols-3", panel)}>
      {[
        ["Offer", "Partner welcome discount"],
        ["Audience", "Lapsed 60–180 days"],
        ["Message", "Come back with a partner pick"],
      ].map(([label, value]) => (
        <div key={label}>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-0.5 text-sm font-semibold">{value}</p>
        </div>
      ))}
    </div>
  );
}

function ToolCard({
  icon,
  title,
  body,
  action,
  children,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col px-4 py-4", panel)}>
      <div className="flex items-center gap-2">
        <span className="text-primary">{icon}</span>
        <h3 className="text-sm font-bold tracking-tight">{title}</h3>
      </div>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
      {children}
      <button
        type="button"
        className="mt-3 inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline"
      >
        {action}
        <ArrowRight size={14} className="opacity-70" />
      </button>
    </div>
  );
}

function TrackingCenter({
  campaign,
  compact,
}: {
  campaign: Campaign;
  compact?: boolean;
}) {
  const links = campaign.workspace.trackingLinks;

  return (
    <section>
      {!compact ? (
        <>
          <h2 className="text-lg font-bold tracking-tight">Tracking</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Paste URL → Generate → Test → Attach ·{" "}
            <Link
              to="/dashboard/campaigns/$campaignId/tools-guide"
              params={{ campaignId: campaign.id }}
              hash="tracking"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              Tools guide
            </Link>
          </p>
        </>
      ) : null}

      {links.length === 0 ? (
        <div className={cn("mt-3 px-5 py-8 text-center", panel)}>
          <p className="text-sm text-muted-foreground">
            No tracking assets yet. Create a link to start measuring.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-3 flex flex-col gap-2.5 sm:hidden">
            {links.map((link) => (
              <li
                key={link.id}
                className={cn("px-4 py-3", panel)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {link.name}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                      {link.destination}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-muted-foreground">
                    {link.channel}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-black/5 pt-2.5">
                  <div>
                    <p className="text-[10px] text-muted-foreground">Clicks</p>
                    <p className="text-sm font-bold tabular-nums">{link.clicks}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Visits</p>
                    <p className="text-sm font-bold tabular-nums">{link.visits}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Scans</p>
                    <p className="text-sm font-bold tabular-nums">
                      {link.scans ?? "—"}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-3 hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 text-xs text-muted-foreground">
                  <th className="pb-2.5 pr-3 font-semibold">Name</th>
                  <th className="pb-2.5 pr-3 font-semibold">Destination</th>
                  <th className="pb-2.5 pr-3 font-semibold">Channel</th>
                  <th className="pb-2.5 pr-3 font-semibold tabular-nums">Clicks</th>
                  <th className="pb-2.5 pr-3 font-semibold tabular-nums">Visits</th>
                  <th className="pb-2.5 font-semibold tabular-nums">Scans</th>
                </tr>
              </thead>
              <tbody>
                {links.map((link) => (
                  <tr key={link.id} className="border-b border-black/10">
                    <td className="py-3 pr-3 font-semibold">{link.name}</td>
                    <td className="max-w-[14rem] truncate py-3 pr-3 font-mono text-xs text-muted-foreground">
                      {link.destination}
                    </td>
                    <td className="py-3 pr-3 text-muted-foreground">
                      {link.channel}
                    </td>
                    <td className="py-3 pr-3 tabular-nums font-semibold">
                      {link.clicks}
                    </td>
                    <td className="py-3 pr-3 tabular-nums font-semibold">
                      {link.visits}
                    </td>
                    <td className="py-3 tabular-nums font-semibold">
                      {link.scans ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function PerformanceTab({
  campaign,
  isLive,
}: {
  campaign: Campaign;
  isLive: boolean;
}) {
  const ws = campaign.workspace;

  if (!isLive) {
    return (
      <section className={cn("px-5 py-8 text-center", panel)}>
        <h2 className="text-lg font-bold tracking-tight">Performance</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Metrics appear after launch — reach, engagement, clicks, visits and
          scans.
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          Conversion and revenue tracking is available for Verified brands with
          the required commerce integration.
        </p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h2 className="text-lg font-bold tracking-tight">
          {campaign.status === "completed"
            ? "Campaign results"
            : "Campaign performance"}
        </h2>
        <div className="mt-3">
          <KpiStrip campaign={campaign} />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Conversion and revenue tracking is available for Verified brands with
          the required commerce integration. Numbers are hidden until connected.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        {ws.channelPerformance ? (
          <ChannelPerformance campaign={campaign} layout="stack" />
        ) : (
          <div />
        )}
        <BrandShareComparison campaign={campaign} />
      </div>
    </div>
  );
}

const BRAND_SHARE_COLORS = ["#06a397", "#7bc9c1", "#ff6b35", "#111827"] as const;

function BrandShareComparison({ campaign }: { campaign: Campaign }) {
  const share = campaign.workspace.brandShare;
  const brands = share?.byBrand ?? [];

  if (brands.length === 0) {
    return (
      <section className={cn("px-5 py-8 text-center", panel)}>
        <h2 className="text-lg font-bold tracking-tight">Brand contribution</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Brand comparison appears once each participating brand has measurable
          activity.
        </p>
      </section>
    );
  }

  const charts = [
    { key: "reach", label: "Reach" },
    { key: "clicks", label: "Clicks" },
    { key: "scans", label: "Scans" },
  ] as const;

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Brand contribution
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Share of reach, clicks and scans driven by each brand in this
            campaign.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold">
          {brands.map((brand, index) => (
            <span
              key={brand.name}
              className="inline-flex items-center gap-1.5"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor:
                    BRAND_SHARE_COLORS[index % BRAND_SHARE_COLORS.length],
                }}
              />
              {brand.name}
            </span>
          ))}
        </div>
      </div>
      <div className={cn("grid gap-4 px-4 py-5 sm:grid-cols-3 sm:px-5", panel)}>
        {charts.map((chart) => {
          const values = brands.map((brand) => brand[chart.key]);
          const total = values.reduce((sum, value) => sum + value, 0);
          const segments = brands.map((brand, index) => {
            const raw =
              total > 0 ? Math.round((brand[chart.key] / total) * 100) : 0;
            return {
              label: brand.name,
              percent: raw,
              color: BRAND_SHARE_COLORS[index % BRAND_SHARE_COLORS.length]!,
            };
          });

          // Keep percents summing to 100 after rounding
          const roundedTotal = segments.reduce((sum, s) => sum + s.percent, 0);
          if (segments[0] && roundedTotal !== 100 && total > 0) {
            segments[0] = {
              ...segments[0],
              percent: segments[0].percent + (100 - roundedTotal),
            };
          }

          return (
            <div
              key={chart.key}
              className="flex flex-col items-center text-center"
            >
              <ShareDonut segments={segments} />
              <p className="mt-3 text-sm font-bold tracking-tight">
                {chart.label}
              </p>
              <p className="mt-1 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs tabular-nums text-muted-foreground">
                {segments.map((segment, index) => (
                  <span key={segment.label} className="inline-flex items-center">
                    {index > 0 ? (
                      <span className="mr-1.5 text-muted-foreground/60">·</span>
                    ) : null}
                    <span
                      className="font-semibold"
                      style={{ color: segment.color }}
                    >
                      {segment.percent}%
                    </span>
                  </span>
                ))}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ShareDonut({
  segments,
}: {
  segments: { label: string; percent: number; color: string }[];
}) {
  const size = 112;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const primary = segments[0];
  const aria = segments
    .map((segment) => `${segment.label} ${segment.percent}%`)
    .join(", ");

  let offset = 0;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-label={aria}
      >
        {segments.map((segment) => {
          const length = (segment.percent / 100) * circumference;
          const dashOffset = -offset;
          offset += length;
          return (
            <circle
              key={segment.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={stroke}
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
            />
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2">
        <span className="text-lg font-bold tabular-nums tracking-tight">
          {primary?.percent ?? 0}%
        </span>
        <span className="max-w-[4.5rem] truncate text-[10px] font-semibold text-muted-foreground">
          {primary?.label ?? "—"}
        </span>
      </div>
    </div>
  );
}

function ActivityTab({ campaign }: { campaign: Campaign }) {
  const { activity, comments } = campaign.workspace;
  const groups = ["today", "yesterday", "earlier"] as const;
  const groupLabel = {
    today: "Today",
    yesterday: "Yesterday",
    earlier: "Earlier",
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section>
        <h2 className="text-lg font-bold tracking-tight">Shared activity</h2>
        <div className="mt-3 space-y-4">
          {groups.map((group) => {
            const items = activity.filter((a) => a.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group}>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {groupLabel[group]}
                </p>
                <ul className="mt-2 divide-y divide-black/10">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 py-2.5"
                    >
                      <p className="min-w-0 text-sm font-medium">{item.label}</p>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {item.when}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className={cn("px-5 py-4", panel)}>
        <h2 className="text-lg font-bold tracking-tight">Comments</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Tied to campaign work — not a full chat.
        </p>
        {comments.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-xs font-semibold text-primary">
              On: {comments[0]?.attachedTo}
            </p>
            {comments.map((comment) => (
              <div
                key={comment.id}
                className={cn(
                  "rounded-xl px-3 py-2.5",
                  comment.author === "you" ? "bg-primary/10" : "bg-black/5",
                )}
              >
                <p className="text-xs font-semibold text-muted-foreground">
                  {comment.authorName}
                </p>
                <p className="mt-0.5 text-sm">{comment.body}</p>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            placeholder="Add a comment…"
            className="min-w-0 flex-1 rounded-full border-0 bg-[#eceff3]/70 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="button"
            className="w-full rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-[#058a80] sm:w-auto"
          >
            Post
          </button>
        </div>
      </section>
    </div>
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
        status === "setting-up" && "bg-[#111827] text-white",
        status === "completed" && "bg-black/10 text-foreground",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

function TaskStatusPill({
  status,
  compact,
}: {
  status: TaskStatus;
  compact?: boolean;
}) {
  const fullLabel = TASK_STATUS_LABEL[status];
  const shortLabel =
    status === "waiting-for-partner" ? "Waiting" : fullLabel;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full font-semibold whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
        status === "complete" && "bg-primary/15 text-primary",
        status === "in-progress" && "bg-primary/10 text-primary",
        status === "to-do" && "bg-secondary/15 text-secondary",
        status === "waiting-for-partner" && "bg-black/8 text-muted-foreground",
      )}
    >
      {compact ? (
        <>
          <span className="sm:hidden">{shortLabel}</span>
          <span className="hidden sm:inline">{fullLabel}</span>
        </>
      ) : (
        fullLabel
      )}
    </span>
  );
}

function OverlappingLogos({ logos }: { logos: PartnerLogo[] }) {
  return (
    <div className="flex shrink-0 items-center pt-0.5">
      {logos.map((logo, index) => (
        <div
          key={`${logo.name}-${index}`}
          className={cn(
            "flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-[#eceff3] bg-primary/15 text-xs font-bold text-primary",
            index > 0 && "-ml-3",
          )}
          style={{ zIndex: logos.length - index }}
        >
          {logo.src ? (
            <img src={logo.src} alt="" className="h-full w-full object-cover" />
          ) : (
            <span aria-hidden>{logo.initial ?? logo.name.slice(0, 1)}</span>
          )}
        </div>
      ))}
    </div>
  );
}

function ViewGuidelineLink({
  campaignId,
  hash,
}: {
  campaignId: string;
  hash?: string;
}) {
  return (
    <Link
      to="/dashboard/campaigns/$campaignId/guideline"
      params={{ campaignId }}
      hash={hash}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
    >
      View guideline
    </Link>
  );
}

function ViewToolsGuideLink({
  campaignId,
  hash,
}: {
  campaignId: string;
  hash?: string;
}) {
  return (
    <Link
      to="/dashboard/campaigns/$campaignId/tools-guide"
      params={{ campaignId }}
      hash={hash}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white/50 px-3.5 py-1.5 text-sm font-semibold text-foreground transition hover:border-black/20"
    >
      <Wrench size={14} className="opacity-70" />
      Tools guide
    </Link>
  );
}

function initialSetupStep(campaign: Campaign): SetupStepId {
  const current = campaign.workspace.progressSteps.find(
    (s) => s.state === "current",
  )?.id;
  if (current && SETUP_STEPS.some((s) => s.id === current)) {
    return current as SetupStepId;
  }
  if (campaign.status === "ready-to-launch") return "check";
  return "reconfirm";
}

function placementHint(
  campaignId: CampaignId,
  channelId: ActivationChannelId,
): string | null {
  if (channelId === "email" && campaignId === "customer-reactivation") {
    return "Reactivation email";
  }
  if (channelId === "email" && campaignId === "audience-exchange") {
    return "Newsletter or dedicated partner email";
  }
  if (channelId === "website" && campaignId === "partner-bundle") {
    return "Product page, cart or post-purchase";
  }
  return null;
}

function configFromCampaign(campaign: Campaign): EditableCampaignConfig {
  const campaignId = campaignIdFromTitle(campaign.type);
  const scaleId = scaleIdFromLabel(campaign.workspace.scaleLabel);
  const channelIds = uniqueChannelIds([
    ...campaign.workspace.yourChannels,
    ...campaign.workspace.partnerChannels,
    ...(campaign.workspace.partner2Channels ?? []),
  ]);
  const offered = availableChannels(campaignId, scaleId);
  const offeredIds = new Set(offered.map((c) => c.id));
  const validChannels =
    channelIds.filter((id) => offeredIds.has(id)).length > 0
      ? channelIds.filter((id) => offeredIds.has(id))
      : offered.slice(0, 2).map((c) => c.id);

  const option = CAMPAIGN_OPTIONS.find((item) => item.id === campaignId)!;
  const scale = PARTNERSHIP_SCALE_OPTIONS.find((item) => item.id === scaleId)!;

  return {
    campaignId,
    typeTitle: option.title,
    scaleId,
    scaleLabel: scale.label,
    channelIds: validChannels,
    channelLabels: validChannels.map(channelLabel),
    objective: campaign.workspace.objective || option.description,
  };
}

function scaleIdFromLabel(label: string): PartnershipScaleId {
  const normalized = label.toLowerCase();
  if (normalized.includes("5") || normalized.includes("8")) {
    return "five-to-eight";
  }
  if (normalized.startsWith("4")) return "four";
  if (normalized.startsWith("3")) return "three";
  return "two";
}

function uniqueChannelIds(labels: string[]): ActivationChannelId[] {
  const ids = labels
    .map(channelIdFromLabel)
    .filter((id): id is ActivationChannelId => id != null);
  return [...new Set(ids)];
}

function channelIdFromLabel(label: string): ActivationChannelId | null {
  const normalized = label.toLowerCase();
  if (normalized.includes("email")) return "email";
  if (normalized.includes("website") || normalized.includes("online store")) {
    return "website";
  }
  if (normalized.includes("social")) return "social";
  if (normalized.includes("paid")) return "paid";
  if (
    normalized.includes("post-purchase") ||
    normalized.includes("post purchase")
  ) {
    return "post-purchase";
  }
  if (normalized.includes("loyalty")) return "loyalty";
  if (
    normalized.includes("packaging") ||
    normalized.includes("flyer") ||
    normalized.includes("qr")
  ) {
    return "packaging";
  }
  if (normalized.includes("other partner") || normalized === "other") {
    return "other";
  }
  return null;
}

function channelLabel(id: ActivationChannelId): string {
  return (
    ACTIVATION_CHANNEL_OPTIONS.find((option) => option.id === id)?.label ?? id
  );
}
