import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CampaignGuidelinePage } from "@/components/dashboard/CampaignGuideline";
import {
  campaignIdFromTitle,
  getCampaignGuideline,
} from "@/content/campaignGuidelines";
import { getCampaignById } from "@/lib/campaigns";
import type { PartnershipScaleId } from "@/lib/partnershipMatrices";

export const Route = createFileRoute(
  "/dashboard/campaigns/$campaignId_/guideline",
)({
  component: CampaignGuidelineRoute,
});

function CampaignGuidelineRoute() {
  const { campaignId } = Route.useParams();
  const campaign = getCampaignById(campaignId);

  if (!campaign) {
    return (
      <div className="flex min-h-0 w-full flex-1 flex-col gap-4 pb-4">
        <Link
          to="/dashboard/active-campaigns"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={14} />
          Active campaigns
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Campaign not found
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            No campaign matches{" "}
            <span className="font-mono text-foreground">{campaignId}</span>.
          </p>
        </div>
      </div>
    );
  }

  const guideline = getCampaignGuideline(campaignIdFromTitle(campaign.type));
  const scaleId = scaleIdFromLabel(campaign.workspace.scaleLabel);

  return (
    <CampaignGuidelinePage
      campaign={campaign}
      guideline={guideline}
      scaleId={scaleId}
      workspaceHref={`/dashboard/campaigns/${campaign.id}`}
    />
  );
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
