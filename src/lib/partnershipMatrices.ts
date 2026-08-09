/**
 * Bramsy partnership decision matrices.
 * Legend: suggested (🟢) · doable (🟡) · not-offered (🔴)
 * Combinations not listed as suggested/doable must not be invented.
 */

export type FitLevel = "suggested" | "doable" | "not-offered";

export type CampaignId =
  | "audience-exchange"
  | "partner-bundle"
  | "customer-reactivation"
  | "partner-rewards"
  | "growth-ecosystem";

export type PartnershipScaleId = "two" | "three" | "four" | "five-to-eight";

export type ActivationChannelId =
  | "email"
  | "website"
  | "social"
  | "paid"
  | "post-purchase"
  | "loyalty"
  | "packaging"
  | "other";

export const CAMPAIGN_OPTIONS: {
  id: CampaignId;
  title: string;
  description: string;
}[] = [
  {
    id: "audience-exchange",
    title: "Partner audience exchange",
    description: "Reach each other's relevant customer audiences.",
  },
  {
    id: "partner-bundle",
    title: "Partner bundle",
    description: "Combine complementary products or offers.",
  },
  {
    id: "customer-reactivation",
    title: "Customer reactivation",
    description:
      "Bring existing customers back through relevant partner offers.",
  },
  {
    id: "partner-rewards",
    title: "Partner rewards",
    description: "Create shared rewards and benefits for customers.",
  },
  {
    id: "growth-ecosystem",
    title: "Growth ecosystem",
    description: "Join a curated multi-brand growth ecosystem.",
  },
];

/** Educational copy for the campaign “Learn more” panel — keep the wizard itself simple. */
export const CAMPAIGN_LEARN_MORE: {
  id: CampaignId;
  title: string;
  description: string;
  outcomes: string[];
}[] = [
  {
    id: "audience-exchange",
    title: "Partner audience exchange",
    description:
      "Reach each other's relevant customer audiences. Complementary brands can introduce each other to customer communities through relevant offers, recommendations and partner experiences. This helps both brands reach new customers without relying entirely on paid acquisition, while keeping customer relationships protected.",
    outcomes: [
      "Reach new and relevant customers",
      "Exchange audience access between complementary brands",
      "Increase brand awareness and product discovery",
      "Create cross-selling and sales opportunities",
    ],
  },
  {
    id: "partner-bundle",
    title: "Partner bundle",
    description:
      "Combine complementary products or offers into a shared customer proposition. Bundles create value for customers while giving both brands an opportunity to reach each other's audiences and generate additional sales.",
    outcomes: [
      "Reach new customer audiences",
      "Increase product discovery",
      "Create cross-selling opportunities",
      "Drive incremental sales and average order value",
    ],
  },
  {
    id: "customer-reactivation",
    title: "Customer reactivation",
    description:
      "Bring existing customers back through relevant partner experiences. Give customers a new reason to return while introducing them to complementary products and brands.",
    outcomes: [
      "Reactivate existing customers",
      "Generate repeat purchases",
      "Introduce complementary products",
      "Create additional sales opportunities",
    ],
  },
  {
    id: "partner-rewards",
    title: "Partner rewards",
    description:
      "Create shared rewards and benefits across complementary customer communities. Rewards can strengthen engagement and loyalty while creating opportunities for cross-brand discovery and customer acquisition.",
    outcomes: [
      "Increase customer engagement",
      "Strengthen loyalty",
      "Reach new customer audiences",
      "Drive cross-brand discovery and purchases",
    ],
  },
  {
    id: "growth-ecosystem",
    title: "Growth ecosystem",
    description:
      "Join a curated 5–8 brand ecosystem where complementary brands combine their reach and customer communities. Unlike a 1:1 audience exchange, a growth ecosystem creates a multiplier effect across multiple brands, increasing awareness, discovery and access to new audiences.",
    outcomes: [
      "Multiply audience reach across multiple brands",
      "Increase awareness at a larger scale",
      "Reach new customer communities",
      "Create more opportunities for product discovery and sales",
    ],
  },
];

export const PARTNERSHIP_SCALE_OPTIONS: {
  id: PartnershipScaleId;
  label: string;
}[] = [
  { id: "two", label: "2 brands" },
  { id: "three", label: "3 brands" },
  { id: "four", label: "4 brands" },
  { id: "five-to-eight", label: "5–8 brands" },
];

export const ACTIVATION_CHANNEL_OPTIONS: {
  id: ActivationChannelId;
  label: string;
}[] = [
  { id: "email", label: "Email" },
  { id: "website", label: "Website & online store" },
  { id: "social", label: "Social media" },
  { id: "paid", label: "Paid advertising" },
  { id: "post-purchase", label: "Post-purchase" },
  { id: "loyalty", label: "Loyalty & customer accounts" },
  { id: "packaging", label: "Packaging, flyers & QR codes" },
  { id: "other", label: "Other partner channels" },
];

const S: FitLevel = "suggested";
const D: FitLevel = "doable";
const N: FitLevel = "not-offered";

/** Matrix 1: Campaign × Activation method */
const CAMPAIGN_CHANNEL_FIT: Record<
  CampaignId,
  Record<ActivationChannelId, FitLevel>
> = {
  "audience-exchange": {
    email: S,
    website: S,
    social: S,
    paid: D,
    "post-purchase": S,
    loyalty: D,
    packaging: S,
    other: D,
  },
  "partner-bundle": {
    email: S,
    website: S,
    social: S,
    paid: S,
    "post-purchase": S,
    loyalty: D,
    packaging: S,
    other: D,
  },
  "customer-reactivation": {
    email: S,
    website: D,
    social: D,
    paid: S,
    "post-purchase": S,
    loyalty: S,
    packaging: N,
    other: D,
  },
  "partner-rewards": {
    email: S,
    website: D,
    social: D,
    paid: N,
    "post-purchase": D,
    loyalty: S,
    packaging: D,
    other: D,
  },
  "growth-ecosystem": {
    email: S,
    website: D,
    social: S,
    paid: N,
    "post-purchase": N,
    loyalty: N,
    packaging: S,
    other: D,
  },
};

/** Matrix 2: Campaign × Partnership scale */
const CAMPAIGN_SCALE_FIT: Record<
  CampaignId,
  Record<PartnershipScaleId, FitLevel>
> = {
  "audience-exchange": {
    two: S,
    three: S,
    four: D,
    "five-to-eight": N,
  },
  "partner-bundle": {
    two: S,
    three: D,
    four: N,
    "five-to-eight": N,
  },
  "customer-reactivation": {
    two: S,
    three: D,
    four: N,
    "five-to-eight": N,
  },
  "partner-rewards": {
    two: S,
    three: S,
    four: D,
    "five-to-eight": N,
  },
  "growth-ecosystem": {
    two: N,
    three: N,
    four: N,
    "five-to-eight": S,
  },
};

/** Matrix 3: Activation method × Partnership scale */
const CHANNEL_SCALE_FIT: Record<
  ActivationChannelId,
  Record<PartnershipScaleId, FitLevel>
> = {
  email: { two: S, three: S, four: D, "five-to-eight": S },
  website: { two: S, three: S, four: D, "five-to-eight": D },
  social: { two: S, three: S, four: D, "five-to-eight": S },
  paid: { two: S, three: S, four: S, "five-to-eight": N },
  "post-purchase": { two: S, three: D, four: N, "five-to-eight": N },
  loyalty: { two: S, three: S, four: D, "five-to-eight": N },
  packaging: { two: S, three: S, four: D, "five-to-eight": S },
  other: { two: D, three: D, four: D, "five-to-eight": D },
};

export function combineFit(a: FitLevel, b: FitLevel): FitLevel {
  if (a === "not-offered" || b === "not-offered") return "not-offered";
  if (a === "suggested" && b === "suggested") return "suggested";
  return "doable";
}

export function isOffered(
  fit: FitLevel,
): fit is Exclude<FitLevel, "not-offered"> {
  return fit !== "not-offered";
}

export function campaignScaleFit(
  campaign: CampaignId,
  scale: PartnershipScaleId,
): FitLevel {
  return CAMPAIGN_SCALE_FIT[campaign][scale];
}

export function campaignChannelFit(
  campaign: CampaignId,
  channel: ActivationChannelId,
): FitLevel {
  return CAMPAIGN_CHANNEL_FIT[campaign][channel];
}

export function channelScaleFit(
  channel: ActivationChannelId,
  scale: PartnershipScaleId,
): FitLevel {
  return CHANNEL_SCALE_FIT[channel][scale];
}

function combineFits(fits: FitLevel[]): FitLevel {
  return fits.reduce<FitLevel>((acc, fit) => combineFit(acc, fit), "suggested");
}

/** Combined campaign(s) + scale fit for an activation channel (Matrix 1 ∩ Matrix 3). */
export function channelFitForSelection(
  campaigns: CampaignId | CampaignId[],
  scale: PartnershipScaleId,
  channel: ActivationChannelId,
): FitLevel {
  const list = Array.isArray(campaigns) ? campaigns : [campaigns];
  if (list.length === 0) return "not-offered";
  return combineFits([
    ...list.map((campaign) => campaignChannelFit(campaign, channel)),
    channelScaleFit(channel, scale),
  ]);
}

/** Scales offered for every selected campaign (Matrix 2 intersection). */
export function availableScales(
  campaigns: CampaignId | CampaignId[],
): {
  id: PartnershipScaleId;
  label: string;
  fit: Exclude<FitLevel, "not-offered">;
}[] {
  const list = Array.isArray(campaigns) ? campaigns : [campaigns];
  if (list.length === 0) return [];

  return PARTNERSHIP_SCALE_OPTIONS.flatMap((option) => {
    const fit = combineFits(
      list.map((campaign) => campaignScaleFit(campaign, option.id)),
    );
    return isOffered(fit) ? [{ ...option, fit }] : [];
  });
}

/** Channels offered for every selected campaign at this scale. */
export function availableChannels(
  campaigns: CampaignId | CampaignId[],
  scale: PartnershipScaleId,
): {
  id: ActivationChannelId;
  label: string;
  fit: Exclude<FitLevel, "not-offered">;
}[] {
  const list = Array.isArray(campaigns) ? campaigns : [campaigns];
  if (list.length === 0) return [];

  return ACTIVATION_CHANNEL_OPTIONS.flatMap((option) => {
    const fit = channelFitForSelection(list, scale, option.id);
    return isOffered(fit) ? [{ ...option, fit }] : [];
  });
}

export const FIT_LABEL: Record<Exclude<FitLevel, "not-offered">, string> = {
  suggested: "Suggested",
  doable: "Doable",
};
