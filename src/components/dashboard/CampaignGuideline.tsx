import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import {
  AFTER_LAUNCH,
  APPROVAL_GUIDELINE,
  BRAND_VISIBILITY,
  CREATIVE_GUIDELINE_NOTE,
  GUIDELINE_FLOW,
  LAUNCH_CHECKLIST,
  PRIVACY_GUIDELINE,
  TRACKING_GUIDELINE,
  VISIBILITY_ROTATION,
  channelLabel,
  type CampaignGuideline,
} from "@/content/campaignGuidelines";
import type { Campaign } from "@/lib/campaigns";
import type { PartnershipScaleId } from "@/lib/partnershipMatrices";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "objective", label: "1. Campaign objective" },
  { id: "how-it-works", label: "2. How the campaign works" },
  { id: "recommended-setup", label: "3. Bramsy recommended setup" },
  { id: "audience", label: "4. Recommended audience targeting" },
  { id: "activation", label: "5. Activation recommendations" },
  { id: "creative", label: "6. Creative and material guidelines" },
  { id: "visibility", label: "7. Brand visibility and rotation" },
  { id: "tracking", label: "8. Tracking requirements" },
  { id: "privacy", label: "9. Privacy and data principles" },
  { id: "approvals", label: "10. Approval and responsibilities" },
  { id: "launch-checklist", label: "11. Launch checklist" },
  { id: "after-launch", label: "12. What happens after launch" },
] as const;

type CampaignGuidelinePageProps = {
  campaign: Campaign;
  guideline: CampaignGuideline;
  scaleId: PartnershipScaleId;
  workspaceHref: string;
};

export function CampaignGuidelinePage({
  campaign,
  guideline,
  scaleId,
  workspaceHref,
}: CampaignGuidelinePageProps) {
  const rotation = VISIBILITY_ROTATION[scaleId];

  return (
    <div className="mx-auto w-full max-w-3xl pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href={workspaceHref}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={14} />
          Back to workspace
        </a>
        <Link
          to="/dashboard/campaigns/$campaignId"
          params={{ campaignId: campaign.id }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Open workspace
          <ExternalLink size={14} className="opacity-70" />
        </Link>
      </div>

      <header className="mt-5 border-b border-black/10 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
          Campaign guideline
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {guideline.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {campaign.partnerLabel} · {campaign.workspace.scaleLabel} ·{" "}
          {campaign.workspace.market}
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Single source of truth for this campaign. Learn what to do and why
          here — then execute in the workspace.
        </p>
      </header>

      <nav
        aria-label="Guideline sections"
        className="mt-6 rounded-2xl border border-black/10 bg-white/40 px-4 py-4 sm:px-5"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Contents
        </p>
        <ol className="mt-3 columns-1 gap-x-8 sm:columns-2">
          {SECTIONS.map((section) => (
            <li key={section.id} className="mb-1.5 break-inside-avoid">
              <a
                href={`#${section.id}`}
                className="text-sm font-medium text-foreground hover:text-primary hover:underline"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-8 flex flex-col gap-10">
        <GuidelineSection id="objective" title="1. Campaign objective">
          <p className="text-sm leading-relaxed text-foreground">
            {guideline.objective.summary}
          </p>
          <FactList
            items={[
              {
                label: "What this campaign achieves",
                value: guideline.objective.summary,
              },
              {
                label: "What the partnership creates",
                value: guideline.objective.partnershipValue,
              },
              {
                label: "How it contributes to growth",
                value: guideline.objective.contribution,
              },
              {
                label: "What success looks like",
                value: guideline.objective.successLooksLike,
              },
            ]}
          />
        </GuidelineSection>

        <GuidelineSection id="how-it-works" title="2. How the campaign works">
          <p className="text-sm text-muted-foreground">
            Recommended flow in simple terms:
          </p>
          <ol className="mt-3 flex flex-wrap items-center gap-2">
            {GUIDELINE_FLOW.map((step, index) => (
              <li key={step} className="flex items-center gap-2 text-sm">
                <span className="rounded-full bg-primary/15 px-3 py-1 font-semibold text-primary">
                  {step}
                </span>
                {index < GUIDELINE_FLOW.length - 1 ? (
                  <span className="text-muted-foreground" aria-hidden>
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </GuidelineSection>

        <GuidelineSection
          id="recommended-setup"
          title="3. Bramsy recommended setup"
        >
          <p className="text-sm leading-relaxed text-foreground">
            {guideline.recommendedSetup}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            These are recommendations based on partnership best practices.
            Partners can adjust based on their own strategy.
          </p>
        </GuidelineSection>

        <GuidelineSection
          id="audience"
          title="4. Recommended audience targeting"
        >
          <ul className="space-y-3">
            {guideline.audienceTargeting.audiences.map((audience) => (
              <li
                key={audience.name}
                className="rounded-xl border border-black/10 px-4 py-3"
              >
                <p className="text-sm font-semibold">{audience.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {audience.why}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-foreground">
            {guideline.audienceTargeting.note}
          </p>
        </GuidelineSection>

        <GuidelineSection
          id="activation"
          title="5. Activation recommendations"
        >
          <p className="text-sm text-muted-foreground">
            Only channels relevant to this campaign are listed.
          </p>
          <ul className="mt-3 space-y-3">
            {guideline.activation.map((item) => (
              <li
                key={item.channelId}
                className="rounded-xl border border-black/10 px-4 py-3"
              >
                <p className="text-sm font-semibold">
                  {channelLabel(item.channelId)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{item.why}</p>
                <p className="mt-1.5 text-sm text-foreground">{item.how}</p>
              </li>
            ))}
          </ul>
        </GuidelineSection>

        <GuidelineSection
          id="creative"
          title="6. Creative and material guidelines"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            {CREATIVE_GUIDELINE_NOTE}
          </p>
          <ul className="mt-3 space-y-3">
            {guideline.creative.map((item) => (
              <li
                key={item.material}
                className="rounded-xl border border-black/10 px-4 py-3"
              >
                <p className="text-sm font-semibold">{item.material}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.guidance}
                </p>
              </li>
            ))}
          </ul>
        </GuidelineSection>

        <GuidelineSection
          id="visibility"
          title="7. Brand visibility and rotation"
        >
          <p className="text-sm text-muted-foreground">
            {BRAND_VISIBILITY.purpose}
          </p>
          <div className="mt-4 rounded-xl bg-[#cfece9] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
              For this campaign · {campaign.workspace.scaleLabel}
            </p>
            <p className="mt-1 text-lg font-bold tracking-tight text-foreground">
              {rotation.pattern}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{rotation.detail}</p>
          </div>
          <dl className="mt-4 grid gap-2 sm:grid-cols-2">
            {(
              Object.entries(VISIBILITY_ROTATION) as [
                PartnershipScaleId,
                (typeof VISIBILITY_ROTATION)[PartnershipScaleId],
              ][]
            ).map(([id, value]) => (
              <div
                key={id}
                className={cn(
                  "rounded-xl border px-3 py-2.5",
                  id === scaleId
                    ? "border-primary/40 bg-primary/5"
                    : "border-black/10",
                )}
              >
                <dt className="text-xs text-muted-foreground">
                  {id === "two"
                    ? "2 brands"
                    : id === "three"
                      ? "3 brands"
                      : id === "four"
                        ? "4 brands"
                        : "5–8 brands"}
                </dt>
                <dd className="mt-0.5 text-sm font-semibold">{value.pattern}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">
            Applies where multiple brands are promoted together:{" "}
            {BRAND_VISIBILITY.appliesTo.join(", ")}.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-foreground">
            {BRAND_VISIBILITY.exception}
          </p>
        </GuidelineSection>

        <GuidelineSection id="tracking" title="8. Tracking requirements">
          <p className="text-sm leading-relaxed text-foreground">
            {TRACKING_GUIDELINE.intro}
          </p>
          <p className="mt-3 text-sm font-semibold">Measurable destinations</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {TRACKING_GUIDELINE.assets.map((asset) => (
              <li
                key={asset}
                className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold"
              >
                {asset}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-semibold">Process</p>
          <ol className="mt-2 flex flex-wrap items-center gap-2">
            {TRACKING_GUIDELINE.steps.map((step, index) => (
              <li key={step} className="flex items-center gap-2 text-sm">
                <span className="rounded-full bg-black/5 px-3 py-1 font-semibold">
                  {step}
                </span>
                {index < TRACKING_GUIDELINE.steps.length - 1 ? (
                  <span className="text-muted-foreground" aria-hidden>
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">
            {TRACKING_GUIDELINE.qrNote}
          </p>
        </GuidelineSection>

        <GuidelineSection id="privacy" title="9. Privacy and data principles">
          <ul className="space-y-2">
            {PRIVACY_GUIDELINE.points.map((point) => (
              <li key={point} className="text-sm leading-relaxed text-foreground">
                {point}
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl border border-black/10 px-4 py-3 text-sm font-medium leading-relaxed">
            {PRIVACY_GUIDELINE.principle}
          </p>
        </GuidelineSection>

        <GuidelineSection
          id="approvals"
          title="10. Approval and responsibilities"
        >
          <p className="text-sm text-muted-foreground">{APPROVAL_GUIDELINE.intro}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {APPROVAL_GUIDELINE.items.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-black/10 px-3 py-2 text-sm font-semibold"
              >
                {item}
              </li>
            ))}
          </ul>
        </GuidelineSection>

        <GuidelineSection id="launch-checklist" title="11. Launch checklist">
          <ul className="space-y-2">
            {LAUNCH_CHECKLIST.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <span
                  className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-black/20"
                  aria-hidden
                />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-base font-bold text-primary">Ready to launch</p>
        </GuidelineSection>

        <GuidelineSection id="after-launch" title="12. What happens after launch">
          <ul className="space-y-2">
            {AFTER_LAUNCH.map((item) => (
              <li key={item} className="text-sm leading-relaxed text-foreground">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            This guideline explains the process — it does not replace Analytics
            or the live campaign workspace.
          </p>
        </GuidelineSection>
      </div>
    </div>
  );
}

function GuidelineSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6">
      <h2 className="text-lg font-bold tracking-tight text-foreground">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function FactList({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <dl className="mt-4 space-y-3">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            {item.label}
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-foreground">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
