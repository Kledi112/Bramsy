import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Wrench } from "lucide-react";
import {
  ASSET_CHAIN_GUIDE,
  QR_CODE_GUIDE,
  TESTING_GUIDE,
  TOOLS_SUPPORT,
  TRACKING_LINK_GUIDE,
  toolModuleLabel,
  type ToolsGuideFocus,
} from "@/content/campaignToolsGuide";
import type { Campaign } from "@/lib/campaigns";
import { cn } from "@/lib/utils";

type CampaignToolsGuidePageProps = {
  campaign: Campaign;
  focus: ToolsGuideFocus;
  workspaceHref: string;
};

export function CampaignToolsGuidePage({
  campaign,
  focus,
  workspaceHref,
}: CampaignToolsGuidePageProps) {
  const showQr = focus.relevantTools.includes("qr-codes");

  return (
    <div className="mx-auto w-full max-w-2xl pb-16">
      <a
        href={workspaceHref}
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft size={14} />
        Back to workspace
      </a>

      <header className="mt-5 border-b border-black/10 pb-5">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
          <Wrench size={12} />
          Tools guide
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          How to use Bramsy tools
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {focus.title} · {campaign.partnerLabel}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          What to paste, what Bramsy generates, how to test, where to attach it.
          Campaign strategy stays in the Campaign guideline.
        </p>
      </header>

      <section className="mt-6 rounded-2xl border border-black/10 bg-white/40 px-4 py-4 sm:px-5">
        <h2 className="text-sm font-bold tracking-tight">
          Tools for this campaign
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">{focus.toolsSummary}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {focus.relevantTools.map((tool) => (
            <li
              key={tool}
              className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary"
            >
              {toolModuleLabel(tool)}
            </li>
          ))}
        </ul>
        {focus.extraToolNote ? (
          <p className="mt-3 text-sm text-foreground">{focus.extraToolNote}</p>
        ) : null}
      </section>

      <div className="mt-8 flex flex-col gap-8">
        <GuideBlock id="tracking" title="1. Bramsy tracking links">
          <WorkflowSteps steps={TRACKING_LINK_GUIDE.workflow} />
          <p className="mt-3 text-sm text-muted-foreground">
            Every measurable clickable destination should use a Bramsy tracking
            link:
          </p>
          <ChipList items={TRACKING_LINK_GUIDE.destinations} />
          <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-sm text-foreground">
            {TRACKING_LINK_GUIDE.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-primary">
            <Check size={14} strokeWidth={3} />
            {TRACKING_LINK_GUIDE.testedStatus}
          </p>
        </GuideBlock>

        {showQr ? (
          <GuideBlock id="qr" title="2. QR codes">
            <p className="text-sm text-muted-foreground">{QR_CODE_GUIDE.rule}</p>
            <WorkflowSteps steps={QR_CODE_GUIDE.workflow} className="mt-3" />
            <p className="mt-3 text-sm text-muted-foreground">Relevant uses:</p>
            <ChipList items={QR_CODE_GUIDE.uses} />
          </GuideBlock>
        ) : null}

        <GuideBlock
          id="assets"
          title={`${showQr ? "3" : "2"}. Campaign assets`}
        >
          <p className="text-sm text-muted-foreground">{ASSET_CHAIN_GUIDE.intro}</p>
          <p className="mt-2 text-sm font-semibold text-foreground">
            {ASSET_CHAIN_GUIDE.chain}
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 text-xs text-muted-foreground">
                  <th className="pb-2 pr-3 font-semibold">Asset</th>
                  <th className="pb-2 pr-3 font-semibold">Destination</th>
                  <th className="pb-2 pr-3 font-semibold">Tracking</th>
                  <th className="pb-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {focus.assetExamples.map((row) => (
                  <tr key={row.asset} className="border-b border-black/10">
                    <td className="py-2.5 pr-3 font-semibold">{row.asset}</td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {row.destination}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {row.tracking}
                    </td>
                    <td className="py-2.5 font-semibold text-primary">
                      {row.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GuideBlock>

        <GuideBlock
          id="testing"
          title={`${showQr ? "4" : "3"}. Testing`}
        >
          <p className="text-sm text-muted-foreground">{TESTING_GUIDE.intro}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {TESTING_GUIDE.statuses.map((status) => (
              <li
                key={status}
                className="rounded-xl border border-black/10 px-3 py-2 text-sm font-semibold"
              >
                {status}
              </li>
            ))}
          </ul>
        </GuideBlock>
      </div>

      <footer className="mt-10 rounded-2xl border border-black/10 px-4 py-4 sm:px-5">
        <p className="text-sm font-semibold text-foreground">
          {TOOLS_SUPPORT.prompt}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{TOOLS_SUPPORT.detail}</p>
        <Link
          to="/contact"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex text-sm font-semibold text-primary hover:underline"
        >
          {TOOLS_SUPPORT.cta}
        </Link>
      </footer>
    </div>
  );
}

function GuideBlock({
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

function WorkflowSteps({
  steps,
  className,
}: {
  steps: readonly string[];
  className?: string;
}) {
  return (
    <ol className={cn("flex flex-wrap items-center gap-2", className)}>
      {steps.map((step, index) => (
        <li key={step} className="flex items-center gap-2 text-sm">
          <span className="rounded-full bg-black/5 px-3 py-1 font-semibold">
            {step}
          </span>
          {index < steps.length - 1 ? (
            <span className="text-muted-foreground" aria-hidden>
              →
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

function ChipList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
