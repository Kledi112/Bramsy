import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Link2,
  Mail,
  Monitor,
  QrCode,
} from "lucide-react";
import type {
  Campaign,
  CampaignStatus,
  PartnerLogo,
  TaskStatus,
  WorkspaceAsset,
  WorkspaceTask,
} from "@/lib/campaigns";
import { PRIMARY_CTA, TASK_STATUS_LABEL } from "@/lib/campaigns";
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

type TabId = "overview" | "tools" | "performance" | "activity";

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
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
  userInitials: string;
};

export function CampaignWorkspace({
  campaign,
  userInitials,
}: CampaignWorkspaceProps) {
  const [tab, setTab] = useState<TabId>("overview");
  const [config, setConfig] = useState<EditableCampaignConfig>(() =>
    configFromCampaign(campaign),
  );

  useEffect(() => {
    setConfig(configFromCampaign(campaign));
    setTab("overview");
  }, [campaign.id]);

  const ws = campaign.workspace;
  const isLive = campaign.status === "live" || campaign.status === "completed";
  const showStepper =
    campaign.status === "setting-up" ||
    campaign.status === "ready-to-launch";

  const openPerformance = () => setTab("performance");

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
    <div className="flex min-h-0 w-full flex-1 flex-col gap-5 pb-6">
      <WorkspaceHeader
        campaign={displayCampaign}
        userInitials={userInitials}
        onPrimaryAction={
          campaign.status === "live" || campaign.status === "completed"
            ? openPerformance
            : undefined
        }
      />

      {showStepper ? <ProgressStepper steps={ws.progressSteps} /> : null}

      <div
        className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-black/10"
        role="tablist"
        aria-label="Workspace sections"
      >
        {TABS.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.id)}
              className={cn(
                "-mb-px border-b-2 pb-2.5 text-sm font-semibold transition-colors",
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
          isLive={isLive}
          config={config}
          onConfigChange={setConfig}
        />
      ) : null}
      {tab === "tools" ? <ToolsTab campaign={displayCampaign} /> : null}
      {tab === "performance" ? (
        <PerformanceTab campaign={displayCampaign} isLive={isLive} />
      ) : null}
      {tab === "activity" ? <ActivityTab campaign={displayCampaign} /> : null}
    </div>
  );
}

function WorkspaceHeader({
  campaign,
  userInitials,
  onPrimaryAction,
}: {
  campaign: Campaign;
  userInitials: string;
  onPrimaryAction?: () => void;
}) {
  const ws = campaign.workspace;
  const cta = PRIMARY_CTA[campaign.status];

  return (
    <div>
      <Link
        to="/dashboard/active-campaigns"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft size={14} />
        Active campaigns
      </Link>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <OverlappingLogos logos={campaign.logos} />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {campaign.type}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {campaign.partnerLabel} · {ws.scaleLabel} · {ws.market} ·{" "}
              {ws.startDate} → {ws.endDate}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <StatusPill status={campaign.status} />
          <button
            type="button"
            onClick={onPrimaryAction}
            className={cn(
              "rounded-full px-5 py-2.5 text-sm font-semibold transition",
              campaign.status === "ready-to-launch"
                ? "bg-secondary text-secondary-foreground hover:opacity-90"
                : "bg-primary text-primary-foreground hover:bg-[#058a80]",
            )}
          >
            {cta}
          </button>
          <button
            type="button"
            className="rounded-full border border-black/10 px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-black/20"
          >
            Message partner
          </button>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary"
            aria-hidden
          >
            {userInitials}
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
  return (
    <ol className="flex flex-wrap items-start gap-x-1 gap-y-3 border-b border-black/10 pb-5 sm:gap-x-0">
      {steps.map((step, index) => {
        const done = step.state === "done";
        const current = step.state === "current";
        return (
          <li
            key={step.id}
            className="flex min-w-0 flex-1 items-start gap-1 sm:min-w-[6.5rem]"
          >
            <div className="flex min-w-0 flex-1 flex-col items-center text-center">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                  done && "bg-primary text-primary-foreground",
                  current && "bg-primary/15 text-primary ring-2 ring-primary",
                  !done &&
                    !current &&
                    "border border-black/15 bg-transparent text-muted-foreground",
                )}
              >
                {done ? <Check size={14} strokeWidth={2.5} /> : index + 1}
              </div>
              <p
                className={cn(
                  "mt-2 text-[11px] leading-snug font-semibold sm:text-xs",
                  current ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {step.label}
              </p>
            </div>
            {index < steps.length - 1 ? (
              <div
                className={cn(
                  "mt-3.5 hidden h-px flex-[0.4] sm:block",
                  done ? "bg-primary/50" : "bg-black/10",
                )}
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function OverviewTab({
  campaign,
  isLive,
  config,
  onConfigChange,
}: {
  campaign: Campaign;
  isLive: boolean;
  config: EditableCampaignConfig;
  onConfigChange: (next: EditableCampaignConfig) => void;
}) {
  const ws = campaign.workspace;

  return (
    <div className="flex flex-col gap-5">
      {isLive ? <KpiStrip campaign={campaign} /> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className={cn("px-4 py-3.5", wellTeal)}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
            Your next step
          </p>
          <p className="mt-1.5 text-sm font-semibold text-foreground">
            {ws.yourNextStep}
          </p>
        </div>
        <div className={cn("px-4 py-3.5", panel)}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Waiting for partner
          </p>
          <p className="mt-1.5 text-sm font-semibold text-foreground">
            {ws.waitingForPartner ?? "Nothing blocked — partner is up to date."}
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 lg:gap-0">
        <BrandColumn
          title="Your brand"
          brandName={campaign.logos[0].name}
          tasks={ws.yourTasks}
          channels={ws.yourChannels}
          className="lg:border-r lg:border-black/10 lg:pr-6"
        />
        <BrandColumn
          title="Partner brand"
          brandName={campaign.logos[1].name}
          tasks={ws.partnerTasks}
          channels={ws.partnerChannels}
          className="lg:pl-6"
        />
      </div>

      {campaign.status === "ready-to-launch" ? (
        <LaunchReadiness campaign={campaign} />
      ) : null}

      <CampaignDetails
        campaign={campaign}
        config={config}
        onConfigChange={onConfigChange}
      />
    </div>
  );
}

function BrandColumn({
  title,
  brandName,
  tasks,
  channels,
  className,
}: {
  title: string;
  brandName: string;
  tasks: WorkspaceTask[];
  channels: string[];
  className?: string;
}) {
  const openTasks = tasks.filter((task) => task.status !== "complete");

  return (
    <section className={cn("min-w-0", className)}>
      <div className="mb-3">
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        <p className="text-xs text-muted-foreground">{brandName}</p>
      </div>

      <h3 className="text-sm font-semibold text-foreground">Open tasks</h3>
      {openTasks.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">All caught up.</p>
      ) : (
        <ul className="mt-2 divide-y divide-black/10">
          {openTasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0"
            >
              <p className="min-w-0 truncate text-sm text-foreground">
                {task.label}
              </p>
              <TaskStatusPill status={task.status} />
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-4 text-sm font-semibold text-foreground">Activation</h3>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {channels.map((channel) => (
          <span
            key={channel}
            className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-foreground"
          >
            {channel}
          </span>
        ))}
      </div>
    </section>
  );
}

function CampaignDetails({
  campaign,
  config,
  onConfigChange,
}: {
  campaign: Campaign;
  config: EditableCampaignConfig;
  onConfigChange: (next: EditableCampaignConfig) => void;
}) {
  const [open, setOpen] = useState(false);
  const [changing, setChanging] = useState(false);
  const ws = campaign.workspace;

  const rows = [
    { label: "Campaign objective", value: config.objective },
    {
      label: "Activation channels",
      value: config.channelLabels.join(" · "),
    },
    { label: "Partnership scale", value: config.scaleLabel },
    { label: "Target market", value: ws.market },
    { label: "Target audience", value: ws.audience },
    {
      label: "Campaign dates",
      value: `${ws.startDate} → ${ws.endDate}`,
    },
  ];

  return (
    <section className={panel}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left sm:px-6"
        aria-expanded={open}
      >
        <div>
          <h2 className="text-lg font-bold tracking-tight">Campaign details</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Agreed setup — expand to review or change within Bramsy matrices.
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
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              Shared campaign setup
            </p>
            <button
              type="button"
              onClick={() => setChanging((value) => !value)}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {changing ? "Cancel" : "Change campaign"}
            </button>
          </div>

          {changing ? (
            <ChangeCampaignPanel
              config={config}
              onApply={(next) => {
                onConfigChange(next);
                setChanging(false);
              }}
              onCancel={() => setChanging(false)}
            />
          ) : (
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((row) => (
                <div key={row.label} className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{row.label}</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-foreground">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ) : null}
    </section>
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

  const offeredChannelIds = new Set(channels.map((channel) => channel.id));
  const validSelected = channelIds.filter((id) => offeredChannelIds.has(id));

  const selectCampaign = (nextId: CampaignId) => {
    setCampaignId(nextId);
    const nextScales = availableScales(nextId);
    const nextScale =
      nextScales.find((scale) => scale.id === scaleId)?.id ??
      nextScales[0]?.id ??
      "two";
    setScaleId(nextScale);
    const nextChannels = availableChannels(nextId, nextScale);
    const offered = new Set(nextChannels.map((channel) => channel.id));
    setChannelIds((current) => {
      const kept = current.filter((id) => offered.has(id));
      return kept.length > 0
        ? kept
        : nextChannels.slice(0, 2).map((channel) => channel.id);
    });
  };

  const selectScale = (nextScale: PartnershipScaleId) => {
    const offered = availableScales(campaignId).some(
      (scale) => scale.id === nextScale,
    );
    if (!offered) return;
    setScaleId(nextScale);
    const nextChannels = availableChannels(campaignId, nextScale);
    const offeredIds = new Set(nextChannels.map((channel) => channel.id));
    setChannelIds((current) => {
      const kept = current.filter((id) => offeredIds.has(id));
      return kept.length > 0
        ? kept
        : nextChannels.slice(0, 2).map((channel) => channel.id);
    });
  };

  const toggleChannel = (id: ActivationChannelId) => {
    if (!offeredChannelIds.has(id)) return;
    setChannelIds((current) =>
      current.includes(id)
        ? current.filter((channelId) => channelId !== id)
        : [...current, id],
    );
  };

  const canApply = validSelected.length > 0;

  const apply = () => {
    if (!canApply) return;
    const option = CAMPAIGN_OPTIONS.find((item) => item.id === campaignId)!;
    const scale = PARTNERSHIP_SCALE_OPTIONS.find(
      (item) => item.id === scaleId,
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
  };

  return (
    <div className="space-y-4 rounded-xl bg-black/[0.03] px-4 py-4">
      <p className="text-xs text-muted-foreground">
        Only combinations marked Suggested or Doable by Bramsy matrices are
        selectable. Not offered options stay unavailable.
      </p>

      <fieldset>
        <legend className="text-sm font-semibold text-foreground">
          Campaign type
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {CAMPAIGN_OPTIONS.map((option) => {
            const selected = campaignId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => selectCampaign(option.id)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-left transition",
                  selected
                    ? "border-primary bg-primary/10"
                    : "border-black/10 hover:border-black/20",
                )}
              >
                <p className="text-sm font-semibold">{option.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-foreground">
          Partnership scale
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PARTNERSHIP_SCALE_OPTIONS.map((option) => {
            const fit = scales.find((scale) => scale.id === option.id)?.fit;
            const offered = Boolean(fit);
            const selected = scaleId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                disabled={!offered}
                onClick={() => selectScale(option.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  selected && offered && "bg-primary text-primary-foreground",
                  !selected &&
                    offered &&
                    "border border-black/10 text-foreground hover:border-black/20",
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
                {offered ? (
                  <span className="ml-1.5 opacity-70">
                    {FIT_LABEL[fit as Exclude<FitLevel, "not-offered">]}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-foreground">
          Activation channels
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {ACTIVATION_CHANNEL_OPTIONS.map((option) => {
            const fit = channels.find(
              (channel) => channel.id === option.id,
            )?.fit;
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
                    "border border-black/10 text-foreground hover:border-black/20",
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
        {validSelected.length === 0 ? (
          <p className="mt-2 text-xs font-semibold text-secondary">
            Select at least one offered channel.
          </p>
        ) : null}
      </fieldset>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          disabled={!canApply}
          onClick={apply}
          className={cn(
            "rounded-full px-5 py-2.5 text-sm font-semibold transition",
            canApply
              ? "bg-primary text-primary-foreground hover:bg-[#058a80]"
              : "cursor-not-allowed bg-black/10 text-muted-foreground",
          )}
        >
          Apply changes
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-black/10 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-black/20"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function KpiStrip({ campaign }: { campaign: Campaign }) {
  const ws = campaign.workspace;
  const stats = [
    {
      label: "Audience reached",
      value: campaign.audienceReached ?? "—",
      delta: ws.channelPerformance?.emailDelta,
    },
    {
      label: "Engagement",
      value: campaign.engagement ?? "—",
      delta: undefined,
    },
    {
      label: "Clicks",
      value: ws.clicks ?? "—",
      delta: undefined,
    },
  ];

  return (
    <div className="grid grid-cols-3 border-b border-black/10">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className={cn(
            "flex flex-col justify-center px-4 py-4 sm:px-5",
            index < stats.length - 1 && "border-r border-black/10",
          )}
        >
          <p className="text-xs text-muted-foreground">{stat.label}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight tabular-nums text-foreground sm:text-3xl">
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
  );
}

function ChannelPerformance({
  campaign,
  layout = "row",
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
      </div>
    </section>
  );
}

function LaunchReadiness({ campaign }: { campaign: Campaign }) {
  const incomplete =
    campaign.workspace.yourTasks.filter((t) => t.status !== "complete")
      .length +
    campaign.workspace.partnerTasks.filter((t) => t.status !== "complete")
      .length;

  const checks = [
    { label: "Both brands approved", done: incomplete === 0 },
    { label: "Campaign dates confirmed", done: true },
    {
      label: "Activation channels configured",
      done: campaign.workspace.yourChannels.length > 0,
    },
    {
      label: "Required assets uploaded",
      done: campaign.workspace.yourAssets.every((a) => a.status === "complete"),
    },
    {
      label: "Tracking configured",
      done: campaign.workspace.trackingLinks.length > 0,
    },
  ];

  const ready = checks.every((c) => c.done);

  return (
    <section className={cn("px-5 py-4", ready ? wellTeal : panel)}>
      <h2 className="text-lg font-bold tracking-tight">
        {ready ? "Ready to launch" : "Campaign not ready"}
      </h2>
      {!ready ? (
        <p className="mt-1 text-sm text-muted-foreground">
          {incomplete} item{incomplete === 1 ? "" : "s"} still required.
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
                  : "border border-black/15 text-transparent",
              )}
            >
              {check.done ? <Check size={12} strokeWidth={3} /> : null}
            </span>
            {check.label}
          </li>
        ))}
      </ul>
      <button
        type="button"
        disabled={!ready}
        className={cn(
          "mt-4 rounded-full px-5 py-2.5 text-sm font-semibold transition",
          ready
            ? "bg-secondary text-secondary-foreground hover:opacity-90"
            : "cursor-not-allowed bg-black/10 text-muted-foreground",
        )}
      >
        {ready ? "Launch campaign" : "Complete setup"}
        <ArrowRight size={14} className="ml-1.5 inline opacity-70" />
      </button>
    </section>
  );
}

function ToolsTab({ campaign }: { campaign: Campaign }) {
  const type = campaign.type;
  const links = campaign.workspace.trackingLinks;

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h2 className="text-lg font-bold tracking-tight">Campaign tools</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Tools for {type.toLowerCase()} — only what this campaign needs.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <ToolCard
            icon={<Link2 size={16} />}
            title="Tracking links"
            body="Create measurable Bramsy tracking links for partner promotions."
            action="Create link"
          >
            {links[0] ? (
              <div className="mt-3 rounded-xl bg-black/5 px-3 py-2">
                <p className="truncate font-mono text-[11px] text-foreground">
                  {links[0].destination}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {links[0].clicks} clicks · {links[0].visits} visits
                </p>
              </div>
            ) : null}
          </ToolCard>

          <ToolCard
            icon={<QrCode size={16} />}
            title="QR codes"
            body="Generate QR codes from tracking links for packaging, flyers and in-store."
            action="Generate QR"
          />

          <ToolCard
            icon={<Copy size={16} />}
            title="Campaign assets"
            body={assetToolsBlurb(type)}
            action="Open assets"
          />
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
  const groups: { owner: string; assets: WorkspaceAsset[] }[] = [
    { owner: campaign.logos[0].name, assets: campaign.workspace.yourAssets },
    {
      owner: campaign.logos[1].name,
      assets: campaign.workspace.partnerAssets,
    },
  ];

  return (
    <section>
      <h2 className="text-lg font-bold tracking-tight">Shared assets</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Ownership and status for campaign files and creatives.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {groups.map((group) => (
          <div key={group.owner} className={cn("px-4 py-3.5", panel)}>
            <p className="text-sm font-semibold">{group.owner}</p>
            <ul className="mt-2 space-y-1.5">
              {group.assets.map((asset) => (
                <li
                  key={asset.id}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="text-muted-foreground">{asset.label}</span>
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
    return "Product images, descriptions, email copy and website placement.";
  }
  if (type === "Partner rewards") {
    return "Reward offer, eligibility, gift codes and expiration details.";
  }
  if (type === "Customer reactivation") {
    return "Offer, audience, message and campaign identifiers.";
  }
  return "Email copy, website copy, images, partner offer and landing page.";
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

function TrackingCenter({ campaign }: { campaign: Campaign }) {
  const links = campaign.workspace.trackingLinks;

  return (
    <section>
      <h2 className="text-lg font-bold tracking-tight">Tracking</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Bramsy tracking links, QR codes and offer codes for this campaign.
      </p>

      {links.length === 0 ? (
        <div className={cn("mt-3 px-5 py-8 text-center", panel)}>
          <p className="text-sm text-muted-foreground">
            No tracking assets yet. Create a link to start measuring.
          </p>
          <button
            type="button"
            className="mt-3 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-[#058a80]"
          >
            Create tracking link
          </button>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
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

  const metrics = [
    { label: "Reach", value: campaign.audienceReached ?? "—" },
    { label: "Engagement", value: campaign.engagement ?? "—" },
    { label: "Clicks", value: ws.clicks ?? "—" },
    { label: "Visits", value: ws.visits ?? "—" },
    { label: "Scans", value: ws.scans ?? "—" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h2 className="text-lg font-bold tracking-tight">
          {campaign.status === "completed"
            ? "Campaign results"
            : "Campaign performance"}
        </h2>
        <div className="mt-3 grid grid-cols-2 border-b border-black/10 sm:grid-cols-5">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={cn(
                "px-4 py-4",
                index < metrics.length - 1 && "sm:border-r sm:border-black/10",
                index % 2 === 0 && "border-r border-black/10 sm:border-r-0",
                index < 2 && "border-b border-black/10 sm:border-b-0",
                index >= 2 &&
                  index < 4 &&
                  "max-sm:border-b max-sm:border-black/10",
              )}
            >
              <p className="text-xs text-muted-foreground">{metric.label}</p>
              <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                {metric.value}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Conversion and revenue tracking is available for Verified brands with
          the required commerce integration. Numbers are hidden until
          connected.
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

function BrandShareComparison({ campaign }: { campaign: Campaign }) {
  const share = campaign.workspace.brandShare;
  const youName = campaign.logos[0].name;
  const partnerName = campaign.logos[1].name;

  if (!share) {
    return (
      <section className={cn("px-5 py-8 text-center", panel)}>
        <h2 className="text-lg font-bold tracking-tight">You vs partner</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Brand comparison appears once both sides have measurable activity.
        </p>
      </section>
    );
  }

  const charts = [
    { key: "reach", label: "Reach", values: share.reach },
    { key: "clicks", label: "Clicks", values: share.clicks },
    { key: "scans", label: "Scans", values: share.scans },
  ] as const;

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight">You vs partner</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Share of reach, clicks and scans driven by each brand.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            {youName}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#7bc9c1]" />
            {partnerName}
          </span>
        </div>
      </div>

      <div className={cn("grid gap-4 px-4 py-5 sm:grid-cols-3 sm:px-5", panel)}>
        {charts.map((chart) => {
          const total = chart.values.you + chart.values.partner;
          const youPct =
            total > 0 ? Math.round((chart.values.you / total) * 100) : 0;
          const partnerPct = total > 0 ? 100 - youPct : 0;

          return (
            <div
              key={chart.key}
              className="flex flex-col items-center text-center"
            >
              <ShareDonut
                youPercent={youPct}
                youLabel={youName}
                partnerLabel={partnerName}
              />
              <p className="mt-3 text-sm font-bold tracking-tight">
                {chart.label}
              </p>
              <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                <span className="font-semibold text-primary">{youPct}%</span>
                {" · "}
                <span className="font-semibold text-[#05968b]">
                  {partnerPct}%
                </span>
              </p>
              <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                {formatShareCount(chart.values.you)} /{" "}
                {formatShareCount(chart.values.partner)}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ShareDonut({
  youPercent,
  youLabel,
  partnerLabel,
}: {
  youPercent: number;
  youLabel: string;
  partnerLabel: string;
}) {
  const size = 112;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, youPercent));
  const youLength = (clamped / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-label={`${youLabel} ${clamped}%, ${partnerLabel} ${100 - clamped}%`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#7bc9c1"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#06a397"
          strokeWidth={stroke}
          strokeDasharray={`${youLength} ${circumference - youLength}`}
          strokeLinecap="butt"
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold tabular-nums tracking-tight text-foreground">
          {clamped}%
        </span>
        <span className="text-[10px] font-semibold text-muted-foreground">
          you
        </span>
      </div>
    </div>
  );
}

function formatShareCount(value: number) {
  if (value >= 1000) {
    const k = value / 1000;
    return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K`;
  }
  return String(value);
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
                      <p className="text-sm font-medium text-foreground">
                        {item.label}
                      </p>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {item.when}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity yet.</p>
          ) : null}
        </div>
      </section>

      <section className={cn("px-5 py-4", panel)}>
        <h2 className="text-lg font-bold tracking-tight">Comments</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Tied to campaign work — not a full chat.
        </p>

        {comments.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No comments on this campaign yet.
          </p>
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
                <p className="mt-0.5 text-sm text-foreground">{comment.body}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Add a comment…"
            className="min-w-0 flex-1 rounded-full border-0 bg-[#eceff3]/70 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="button"
            className="rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-[#058a80]"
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
        status === "setting-up" && "bg-[#1f2937] text-white",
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
      {TASK_STATUS_LABEL[status]}
    </span>
  );
}

function OverlappingLogos({
  logos,
}: {
  logos: [PartnerLogo, PartnerLogo];
}) {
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

function configFromCampaign(campaign: Campaign): EditableCampaignConfig {
  const campaignId = campaignIdFromTitle(campaign.type);
  const scaleId = scaleIdFromLabel(campaign.workspace.scaleLabel);
  const channelIds = uniqueChannelIds([
    ...campaign.workspace.yourChannels,
    ...campaign.workspace.partnerChannels,
  ]);
  const offered = availableChannels(campaignId, scaleId);
  const offeredIds = new Set(offered.map((channel) => channel.id));
  const validChannels =
    channelIds.filter((id) => offeredIds.has(id)).length > 0
      ? channelIds.filter((id) => offeredIds.has(id))
      : offered.slice(0, 2).map((channel) => channel.id);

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

function campaignIdFromTitle(title: string): CampaignId {
  const match = CAMPAIGN_OPTIONS.find(
    (option) => option.title.toLowerCase() === title.toLowerCase(),
  );
  return match?.id ?? "audience-exchange";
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
  if (normalized.includes("post-purchase") || normalized.includes("post purchase")) {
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
  return null;
}

function channelLabel(id: ActivationChannelId): string {
  return (
    ACTIVATION_CHANNEL_OPTIONS.find((option) => option.id === id)?.label ?? id
  );
}
