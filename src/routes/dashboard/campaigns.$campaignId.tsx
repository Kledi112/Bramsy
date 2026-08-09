import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CampaignWorkspace } from "@/components/dashboard/CampaignWorkspace";
import type { AuthUser } from "@/lib/auth";
import { getCampaignById } from "@/lib/campaigns";

export const Route = createFileRoute("/dashboard/campaigns/$campaignId")({
  component: CampaignWorkspacePage,
});

function CampaignWorkspacePage() {
  const { campaignId } = Route.useParams();
  const { user } = Route.useRouteContext() as { user: AuthUser };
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

  return (
    <CampaignWorkspace
      campaign={campaign}
      userName={user.fullName}
      userAvatarUrl={user.avatarUrl}
    />
  );
}
