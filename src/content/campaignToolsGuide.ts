import { campaignIdFromTitle } from "@/content/campaignGuidelines";
import type {
  ActivationChannelId,
  CampaignId,
} from "@/lib/partnershipMatrices";

export { campaignIdFromTitle };

export type ToolModuleId = "tracking-links" | "qr-codes" | "campaign-assets";

export type ToolsGuideFocus = {
  campaignId: CampaignId;
  title: string;
  relevantTools: ToolModuleId[];
  /** Short line: which tools apply and why for this campaign type. */
  toolsSummary: string;
  assetExamples: { asset: string; destination: string; tracking: string; status: string }[];
  /** Optional note for ecosystem / multi-brand tool setup — not strategy. */
  extraToolNote?: string;
};

export const TRACKING_LINK_GUIDE = {
  workflow: [
    "Paste destination URL",
    "Generate Bramsy link",
    "Test",
    "Attach to asset",
  ],
  destinations: [
    "Email CTA",
    "Website button",
    "Banner",
    "Image",
    "Website widget",
    "Social CTA",
    "Paid advertising destination",
    "Other clickable campaign assets",
  ],
  steps: [
    "Paste the original destination URL.",
    "Bramsy generates the trackable version.",
    "Test the generated link before attaching it to the campaign asset.",
  ],
  testedStatus: "Link tested",
} as const;

export const QR_CODE_GUIDE = {
  workflow: [
    "Select tracking link",
    "Generate QR code",
    "Test",
    "Download / attach to asset",
  ],
  uses: [
    "Flyers",
    "Packaging",
    "Printed materials",
    "In-store materials",
    "Other offline placements",
  ],
  rule: "QR codes must be generated from a Bramsy tracking link — never create offline codes separately.",
} as const;

export const ASSET_CHAIN_GUIDE = {
  chain: "Asset → Destination → Bramsy tracking link → Status",
  intro:
    "Materials come first. Then connect every measurable asset to a destination and a Bramsy tracking link (or QR derived from one) in the Tracking step.",
} as const;

export const TESTING_STATUSES = [
  "Not created",
  "Ready to test",
  "Tested ✓",
  "Issue found",
] as const;

export const TESTING_GUIDE = {
  intro:
    "Before an asset can be marked Ready, its Bramsy link or QR code should be tested. If an asset has no tracking requirement, skip the tracking step.",
  statuses: TESTING_STATUSES,
} as const;

export const TOOLS_SUPPORT = {
  prompt: "Need help preparing your assets?",
  cta: "Get campaign support",
  detail:
    "Bramsy can help with asset adaptation, resizing, QR generation, tracking setup, asset organization and launch preparation.",
} as const;

const FOCUS: Record<CampaignId, Omit<ToolsGuideFocus, "relevantTools"> & { baseTools: ToolModuleId[] }> = {
  "audience-exchange": {
    campaignId: "audience-exchange",
    title: "Partner audience exchange",
    baseTools: ["tracking-links", "campaign-assets", "qr-codes"],
    toolsSummary:
      "Tracking links for every clickable CTA, campaign assets for email/web/social, and QR codes when you use print or packaging.",
    assetExamples: [
      {
        asset: "Email CTA",
        destination: "Partner page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Website banner",
        destination: "Partner page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Flyer",
        destination: "Landing page",
        tracking: "QR code",
        status: "Tested",
      },
    ],
  },
  "partner-bundle": {
    campaignId: "partner-bundle",
    title: "Partner bundle",
    baseTools: ["tracking-links", "campaign-assets", "qr-codes"],
    toolsSummary:
      "Tracking links plus bundle assets (offer, price, landing page). Add QR codes for print or packaging placements.",
    assetExamples: [
      {
        asset: "Email CTA",
        destination: "Bundle page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Website banner",
        destination: "Bundle page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Flyer",
        destination: "Landing page",
        tracking: "QR code",
        status: "Tested",
      },
    ],
  },
  "customer-reactivation": {
    campaignId: "customer-reactivation",
    title: "Customer reactivation",
    baseTools: ["tracking-links", "campaign-assets"],
    toolsSummary:
      "Tracking links and reactivation assets (offer, message, audience identifiers). QR codes only if you add an offline placement.",
    assetExamples: [
      {
        asset: "Email CTA",
        destination: "Offer page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Paid destination",
        destination: "Offer page",
        tracking: "Bramsy link",
        status: "Ready to test",
      },
      {
        asset: "Loyalty module",
        destination: "Reward page",
        tracking: "Bramsy link",
        status: "Tested",
      },
    ],
  },
  "partner-rewards": {
    campaignId: "partner-rewards",
    title: "Partner rewards",
    baseTools: ["tracking-links", "campaign-assets", "qr-codes"],
    toolsSummary:
      "Tracking links and reward assets (offer, eligibility, codes). QR codes when rewards appear on print or packaging.",
    assetExamples: [
      {
        asset: "Email CTA",
        destination: "Reward redeem page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Loyalty module",
        destination: "Reward page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Packaging insert",
        destination: "Reward page",
        tracking: "QR code",
        status: "Ready to test",
      },
    ],
  },
  "growth-ecosystem": {
    campaignId: "growth-ecosystem",
    title: "Growth ecosystem",
    baseTools: ["tracking-links", "qr-codes", "campaign-assets"],
    toolsSummary:
      "Tracking links, QR codes, and shared landing-page assets. Use rotation variants as separate tracked assets where brands share a placement.",
    assetExamples: [
      {
        asset: "Shared landing CTA",
        destination: "Ecosystem page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Email module",
        destination: "Partner page",
        tracking: "Bramsy link",
        status: "Tested",
      },
      {
        asset: "Flyer",
        destination: "Landing page",
        tracking: "QR code",
        status: "Tested",
      },
    ],
    extraToolNote:
      "For shared placements, create a tracking link (or QR) per rotation variant so each brand order stays measurable.",
  },
};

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

export function channelIdsFromCampaignLabels(
  labels: string[],
): ActivationChannelId[] {
  return [
    ...new Set(
      labels
        .map(channelIdFromLabel)
        .filter((id): id is ActivationChannelId => id != null),
    ),
  ];
}

/** Which tool cards to show in the Tools tab for this campaign. */
export function relevantToolModules(
  campaignId: CampaignId,
  channelIds: ActivationChannelId[],
): ToolModuleId[] {
  const focus = FOCUS[campaignId];
  const modules = new Set<ToolModuleId>(["tracking-links", "campaign-assets"]);

  const wantsQr =
    focus.baseTools.includes("qr-codes") &&
    (campaignId === "growth-ecosystem" ||
      channelIds.includes("packaging") ||
      channelIds.includes("other"));

  // Bundle / rewards / audience-exchange: show QR when packaging is selected,
  // or when base config includes QR and packaging-like channels exist.
  if (wantsQr || channelIds.includes("packaging")) {
    modules.add("qr-codes");
  }

  // Preserve a stable card order
  const order: ToolModuleId[] = [
    "tracking-links",
    "qr-codes",
    "campaign-assets",
  ];
  return order.filter((id) => modules.has(id));
}

export function getToolsGuideFocus(
  campaignId: CampaignId,
  channelIds: ActivationChannelId[],
): ToolsGuideFocus {
  const focus = FOCUS[campaignId];
  return {
    campaignId: focus.campaignId,
    title: focus.title,
    toolsSummary: focus.toolsSummary,
    assetExamples: focus.assetExamples,
    extraToolNote: focus.extraToolNote,
    relevantTools: relevantToolModules(campaignId, channelIds),
  };
}

export function toolModuleLabel(id: ToolModuleId): string {
  switch (id) {
    case "tracking-links":
      return "Tracking links";
    case "qr-codes":
      return "QR codes";
    case "campaign-assets":
      return "Campaign assets";
  }
}
