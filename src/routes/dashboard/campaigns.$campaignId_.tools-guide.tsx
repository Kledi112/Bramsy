import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CampaignToolsGuidePage } from "@/components/dashboard/CampaignToolsGuide";
import {
  campaignIdFromTitle,
  channelIdsFromCampaignLabels,
  getToolsGuideFocus,
} from "@/content/campaignToolsGuide";
import { getCampaignById } from "@/lib/campaigns";

export const Route = createFileRoute(
  "/dashboard/campaigns/$campaignId_/tools-guide",
)({
  component: CampaignToolsGuideRoute,
});

function CampaignToolsGuideRoute() {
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

  const typeId = campaignIdFromTitle(campaign.type);
  const channelIds = channelIdsFromCampaignLabels([
    ...campaign.workspace.yourChannels,
    ...campaign.workspace.partnerChannels,
    ...(campaign.workspace.partner2Channels ?? []),
  ]);
  const focus = getToolsGuideFocus(typeId, channelIds);

  return (
    <CampaignToolsGuidePage
      campaign={campaign}
      focus={focus}
      workspaceHref={`/dashboard/campaigns/${campaign.id}`}
    />
  );
}
