import {
  ACTIVATION_CHANNEL_OPTIONS,
  CAMPAIGN_OPTIONS,
  type ActivationChannelId,
  type CampaignId,
  type PartnershipScaleId,
} from "@/lib/partnershipMatrices";

export type GuidelineAudience = {
  name: string;
  why: string;
};

export type GuidelineActivation = {
  channelId: ActivationChannelId;
  why: string;
  how: string;
};

export type GuidelineCreative = {
  material: string;
  guidance: string;
};

export type CampaignGuideline = {
  campaignId: CampaignId;
  title: string;
  objective: {
    summary: string;
    partnershipValue: string;
    contribution: string;
    successLooksLike: string;
  };
  howItWorks: string[];
  recommendedSetup: string;
  audienceTargeting: {
    audiences: GuidelineAudience[];
    note: string;
  };
  activation: GuidelineActivation[];
  creative: GuidelineCreative[];
};

/** Shared brand-rotation sequences by partnership scale. */
export const VISIBILITY_ROTATION: Record<
  PartnershipScaleId,
  { pattern: string; detail: string }
> = {
  two: {
    pattern: "AB → BA",
    detail: "Alternate which brand appears first across shared placements.",
  },
  three: {
    pattern: "ABC → BCA → CAB",
    detail: "Rotate first position across the three brands.",
  },
  four: {
    pattern: "ABCD → BCDA → CDAB → DABC",
    detail: "Continue rotating first position across four brands.",
  },
  "five-to-eight": {
    pattern: "Rotate first position across all brands",
    detail:
      "Apply the same cycle principle used for 2–4 brands: move the first brand to the end and shift the rest forward on each shared placement.",
  },
};

export const GUIDELINE_FLOW = [
  "Partner setup",
  "Audience selection",
  "Campaign materials",
  "Tracking",
  "Launch",
  "Measurement",
] as const;

export const BRAND_VISIBILITY = {
  appliesTo: [
    "Email",
    "Flyers",
    "Shared banners",
    "Landing pages",
    "Shared campaign creatives",
    "Ecosystem placements",
  ],
  purpose:
    "Balanced visibility so no single brand consistently receives first position.",
  exception:
    "Partners can agree to promote one partner more prominently or promote only the partner without reciprocal promotion. Bramsy recommendations are flexible unless the partners explicitly agree otherwise.",
} as const;

export const CREATIVE_GUIDELINE_NOTE =
  "Create and approve creatives first (copy, images, layouts). Generate Bramsy tracking links and QR codes in the Tracking step, then attach them to these assets.";

export const TRACKING_GUIDELINE = {
  intro:
    "After materials are approved, connect every measurable destination with a Bramsy tracking link. Bramsy tracking links are the primary control point for measuring partnership performance and understanding whether the partnership is generating meaningful results.",
  assets: [
    "Image",
    "Button",
    "Banner",
    "Website widget",
    "Email CTA",
    "Social CTA",
    "QR code",
    "Flyer",
    "Packaging link",
  ],
  steps: [
    "Paste destination URL",
    "Generate Bramsy link",
    "Test link",
    "Attach link to asset",
  ],
  qrNote:
    "QR codes should be generated from the relevant Bramsy tracking link in the Tracking step — never create offline codes separately during materials.",
} as const;

export const PRIVACY_GUIDELINE = {
  points: [
    "Partners do not exchange customer contact data.",
    "Bramsy does not access or sell individual customer contact data.",
    "Bramsy measures general campaign and commerce performance data.",
    "Tracking is designed to measure campaign activity without exposing individual customer relationships.",
  ],
  principle:
    "Brands don't exchange customer data. They create opportunities to reach relevant audiences.",
} as const;

export const APPROVAL_GUIDELINE = {
  intro:
    "Both brands remain in control before the campaign goes live. Approve what you own and what will represent your brand publicly.",
  items: [
    "Campaign setup",
    "Campaign materials",
    "Copy",
    "Images",
    "Offers",
    "Landing pages",
    "Tracking links",
    "Launch timing",
  ],
} as const;

export const LAUNCH_CHECKLIST = [
  "Campaign setup agreed",
  "Audience targeting agreed",
  "Materials completed",
  "Partner approvals completed",
  "Bramsy tracking links generated",
  "Tracking links tested",
  "QR codes tested",
  "Links attached to all relevant assets",
  "Website / email / social / print integrations completed",
  "Launch date agreed",
] as const;

export const AFTER_LAUNCH = [
  "Campaign becomes live",
  "Bramsy starts collecting campaign performance data",
  "Partners can monitor activity",
  "Issues can be identified",
  "Campaign can be stopped if necessary",
  "A new campaign can be started with the same or another partner",
] as const;

const GUIDELINES: Record<CampaignId, CampaignGuideline> = {
  "audience-exchange": {
    campaignId: "audience-exchange",
    title: "Partner audience exchange",
    objective: {
      summary:
        "Exchange access to relevant customer audiences between complementary brands without exchanging customer contact data.",
      partnershipValue:
        "Each brand introduces the other to a relevant customer community through offers, recommendations and partner experiences.",
      contribution:
        "Supports audience growth, awareness and discovery while creating commerce and customer-acquisition opportunities for both brands.",
      successLooksLike:
        "Both brands reach new, relevant customers; partner placements perform; and customers understand the partnership without either brand dominating every touchpoint.",
    },
    howItWorks: [...GUIDELINE_FLOW],
    recommendedSetup:
      "Each brand should promote the partnership to its own relevant audience. Bramsy recommends rotating brand prominence across campaign materials.",
    audienceTargeting: {
      audiences: [
        {
          name: "Newsletter subscribers",
          why: "Strong for discovery and awareness introductions between complementary brands.",
        },
        {
          name: "Existing customers",
          why: "Trusted relationships make partner recommendations more credible.",
        },
        {
          name: "Recent purchasers",
          why: "High engagement and product relevance increase partner offer response.",
        },
        {
          name: "Relevant customer segments",
          why: "Match the partner proposition to customers most likely to care.",
        },
      ],
      note: "Bramsy recommends targeting newsletter and existing-customer audiences for this campaign, but partners can choose a different audience if it better fits their strategy.",
    },
    activation: [
      {
        channelId: "email",
        why: "Direct, measurable introduction to a warm audience.",
        how: "Use newsletter, dedicated partner email or post-purchase email with a clear partner CTA.",
      },
      {
        channelId: "website",
        why: "Sustains discovery beyond a single send.",
        how: "Homepage modules, recommendation sections or dedicated partner landing pages.",
      },
      {
        channelId: "social",
        why: "Extends awareness to followers who may not be on email.",
        how: "Feed posts, stories or bio links that point to the partner destination.",
      },
      {
        channelId: "post-purchase",
        why: "Captures customers at a high-intent moment.",
        how: "Thank-you page or confirmation email featuring the partner brand.",
      },
      {
        channelId: "packaging",
        why: "Physical touchpoints reinforce the partnership after purchase.",
        how: "Flyers or packaging inserts with a clear destination CTA (QR comes from Tracking).",
      },
      {
        channelId: "paid",
        why: "Optional amplification when organic reach needs a boost.",
        how: "Paid placements that promote the partnership proposition, not a one-sided brand push.",
      },
      {
        channelId: "loyalty",
        why: "Useful when member audiences are the primary exchange vehicle.",
        how: "Account or rewards surfaces that introduce the partner offer.",
      },
      {
        channelId: "other",
        why: "Partner-specific channels may fit your audience better.",
        how: "Use only if they can carry a clear destination CTA and balanced brand credit.",
      },
    ],
    creative: [
      {
        material: "Email copy",
        guidance:
          "Lead with the customer benefit, name both brands clearly, and include one primary CTA.",
      },
      {
        material: "Email images",
        guidance:
          "Show both brands or a shared visual language. Avoid creatives that look like a single-brand ad.",
      },
      {
        material: "Website banners",
        guidance:
          "State the partnership, the offer, and a clear CTA. Rotate first-brand prominence across placements.",
      },
      {
        material: "Website widgets",
        guidance:
          "Keep copy short; leave one clear CTA ready for a Bramsy link in Tracking.",
      },
      {
        material: "Social assets",
        guidance:
          "Name both brands, explain why the partnership matters, and point to one destination.",
      },
      {
        material: "Paid media assets",
        guidance:
          "Mirror the partnership message used in owned channels so measurement stays comparable.",
      },
      {
        material: "Flyers & packaging",
        guidance:
          "Include both brand marks where space allows. Leave space for a QR that will be generated in Tracking.",
      },
      {
        material: "Landing page assets",
        guidance:
          "Shared pages should credit both brands and rotate prominence across variants when multiple brands participate.",
      },
    ],
  },

  "partner-bundle": {
    campaignId: "partner-bundle",
    title: "Partner bundle",
    objective: {
      summary:
        "Combine complementary products or offers into a shared customer proposition that creates clear value for both brands.",
      partnershipValue:
        "Customers get a stronger combined offer; brands reach each other's audiences and create incremental sales.",
      contribution:
        "Supports commerce, average order value, cross-selling and mutual audience discovery.",
      successLooksLike:
        "The bundle is easy to understand, both brands are visible, and CTAs convert into bundle views and purchases once tracking is attached.",
    },
    howItWorks: [...GUIDELINE_FLOW],
    recommendedSetup:
      "Shared promotional assets should provide balanced visibility to participating brands unless partners agree on a different arrangement.",
    audienceTargeting: {
      audiences: [
        {
          name: "Recent purchasers",
          why: "Natural next-purchase moment for complementary products.",
        },
        {
          name: "Existing customers",
          why: "Familiar buyers are more likely to try a partner add-on or bundle.",
        },
        {
          name: "Newsletter subscribers",
          why: "Good for announcing a time-bound bundle offer.",
        },
        {
          name: "Partner audiences",
          why: "Each brand should introduce the bundle to customers who already trust it.",
        },
      ],
      note: "Bramsy recommends targeting recent purchasers for this campaign, but partners can choose a different audience if it better fits their strategy.",
    },
    activation: [
      {
        channelId: "email",
        why: "Clear place to explain the bundle value and send customers to buy.",
        how: "Dedicated or newsletter feature with one CTA to the bundle page.",
      },
      {
        channelId: "website",
        why: "Product, cart and landing experiences convert bundle interest.",
        how: "Product pages, cart / checkout modules or a dedicated bundle landing page.",
      },
      {
        channelId: "social",
        why: "Shows the combined offer visually.",
        how: "Posts and stories that demonstrate both products together.",
      },
      {
        channelId: "paid",
        why: "Accelerates reach for a commercial offer.",
        how: "Paid creatives that sell the shared proposition.",
      },
      {
        channelId: "post-purchase",
        why: "High intent for complementary add-ons.",
        how: "Thank-you page or confirmation email promoting the partner bundle.",
      },
      {
        channelId: "packaging",
        why: "Reinforces the offer after the first purchase.",
        how: "Inserts with a clear CTA to the bundle destination (QR from Tracking).",
      },
      {
        channelId: "loyalty",
        why: "Useful when members get exclusive bundle pricing.",
        how: "Rewards or account offers that unlock the shared proposition.",
      },
      {
        channelId: "other",
        why: "Retail or partner-owned channels may host the bundle.",
        how: "Keep branding balanced and leave destinations ready for Tracking.",
      },
    ],
    creative: [
      {
        material: "Shared bundle creatives",
        guidance:
          "Present both products as one proposition. Give each brand comparable visual weight unless partners agree otherwise.",
      },
      {
        material: "Email copy & images",
        guidance:
          "Explain what the customer gets, the combined value, and where to redeem — with one clear CTA.",
      },
      {
        material: "Website banners & landing pages",
        guidance:
          "Show both products, pricing or offer mechanics, and clear next steps.",
      },
      {
        material: "Social & paid assets",
        guidance:
          "Lead with the customer value of the combination, not a single brand logo.",
      },
      {
        material: "Flyers & packaging",
        guidance:
          "Keep instructions short; leave space for a QR generated in the Tracking step.",
      },
    ],
  },

  "customer-reactivation": {
    campaignId: "customer-reactivation",
    title: "Customer reactivation",
    objective: {
      summary:
        "Re-engage existing customers through a relevant partner offer, giving them a new reason to return and purchase.",
      partnershipValue:
        "Your brand wins returning customers; the partner brand gains introduction to a warm, relevant audience.",
      contribution:
        "Supports engagement, repeat purchase, customer retention and partner discovery.",
      successLooksLike:
        "Dormant or lapsed customers return, engage with the partner offer, and measurable reactivations appear once tracking is live.",
    },
    howItWorks: [...GUIDELINE_FLOW],
    recommendedSetup:
      "Bramsy recommends pairing reactivation with a compelling partner offer or bundle. A relevant offer can provide a stronger reason for dormant customers to re-engage.",
    audienceTargeting: {
      audiences: [
        {
          name: "Dormant customers",
          why: "Primary reactivation audience — people who previously purchased but have gone quiet.",
        },
        {
          name: "Existing customers",
          why: "Broader win-back when dormancy windows are soft or undefined.",
        },
        {
          name: "Newsletter subscribers",
          why: "Useful when email engagement dropped but relationship remains.",
        },
        {
          name: "Recent purchasers",
          why: "Less typical for reactivation; use only if the partner offer is a clear next step.",
        },
      ],
      note: "Bramsy recommends targeting dormant customers for this campaign, but partners can choose a different audience if it better fits their strategy.",
    },
    activation: [
      {
        channelId: "email",
        why: "Most direct channel for win-back messaging.",
        how: "Reactivation or dedicated partner emails with a clear CTA to the offer.",
      },
      {
        channelId: "paid",
        why: "Reaches dormant customers who no longer open email.",
        how: "Retargeting or lookalike-style campaigns promoting the partner reason to return.",
      },
      {
        channelId: "loyalty",
        why: "Members often respond to exclusive partner benefits.",
        how: "Account or rewards surfaces featuring the partner reactivation offer.",
      },
      {
        channelId: "post-purchase",
        why: "Can support near-lapse prevention after a quiet period.",
        how: "Follow-up experiences that introduce a partner reason to buy again.",
      },
      {
        channelId: "website",
        why: "Supports returning visitors who come back through other channels.",
        how: "Targeted banners or account-area modules for recognized customers.",
      },
      {
        channelId: "social",
        why: "Optional awareness layer for the win-back offer.",
        how: "Keep messaging partner-forward and point to one destination.",
      },
      {
        channelId: "other",
        why: "CRM or partner-owned channels may fit your reactivation motion.",
        how: "Only include channels that can carry a clear destination CTA.",
      },
    ],
    creative: [
      {
        material: "Email copy",
        guidance:
          "Acknowledge the return invitation, lead with the partner reason to come back, and keep one clear CTA.",
      },
      {
        material: "Email images",
        guidance:
          "Feature the partner offer prominently while keeping your brand as the sender.",
      },
      {
        material: "Website banners & widgets",
        guidance:
          "Use for returning visitors; avoid generic homepage noise that dilutes the reactivation message.",
      },
      {
        material: "Social & paid assets",
        guidance:
          "Speak to customers who already know you — focus on the new partner reason, not first-time brand awareness.",
      },
      {
        material: "Loyalty / account creatives",
        guidance:
          "Present the partner benefit as a member-relevant unlock with a clear redeem path.",
      },
      {
        material: "Landing page assets",
        guidance:
          "Explain the offer, eligibility if any, and next step. Credit both brands clearly.",
      },
    ],
  },

  "partner-rewards": {
    campaignId: "partner-rewards",
    title: "Partner rewards",
    objective: {
      summary:
        "Create shared rewards and benefits across complementary customer communities to strengthen engagement and cross-brand discovery.",
      partnershipValue:
        "Customers receive meaningful benefits; brands deepen loyalty while introducing each other to member audiences.",
      contribution:
        "Supports engagement, loyalty, audience growth and cross-brand purchases.",
      successLooksLike:
        "Members redeem or engage with partner rewards, both brands stay visible, and reward destinations show healthy activity once tracking is attached.",
    },
    howItWorks: [...GUIDELINE_FLOW],
    recommendedSetup:
      "Bramsy recommends anchoring partner rewards in loyalty or account experiences, then reinforcing them through email. Keep reward value clear and brand credit balanced.",
    audienceTargeting: {
      audiences: [
        {
          name: "Loyalty / member customers",
          why: "Primary audience for rewards exchange and exclusive benefits.",
        },
        {
          name: "Existing customers",
          why: "Strong when rewards are used to deepen an existing relationship.",
        },
        {
          name: "Newsletter subscribers",
          why: "Good for announcing new partner benefits.",
        },
        {
          name: "Partner audiences",
          why: "Each brand should promote the reciprocal reward to its own community.",
        },
      ],
      note: "Bramsy recommends targeting loyalty members for this campaign, but partners can choose a different audience if it better fits their strategy.",
    },
    activation: [
      {
        channelId: "loyalty",
        why: "Natural home for rewards, points and member benefits.",
        how: "Loyalty dashboard, rewards area or customer account offer.",
      },
      {
        channelId: "email",
        why: "Drives awareness and redemption of the partner benefit.",
        how: "Member emails with a clear CTA into the reward experience.",
      },
      {
        channelId: "website",
        why: "Supports discovery for logged-in or returning members.",
        how: "Account-adjacent modules or reward landing pages.",
      },
      {
        channelId: "post-purchase",
        why: "Can award or unlock partner benefits after a purchase.",
        how: "Thank-you or confirmation experiences that introduce the partner reward.",
      },
      {
        channelId: "social",
        why: "Optional awareness for the shared benefit.",
        how: "Highlight the customer value; leave one destination for Tracking.",
      },
      {
        channelId: "packaging",
        why: "Physical reminders can drive reward redemption.",
        how: "Inserts with a clear CTA (QR generated in Tracking).",
      },
      {
        channelId: "other",
        why: "Partner reward catalogues or member apps may apply.",
        how: "Ensure branding stays consistent; attach tracking next.",
      },
    ],
    creative: [
      {
        material: "Loyalty / account creatives",
        guidance:
          "State the reward clearly, eligibility, and redemption path. Credit both brands.",
      },
      {
        material: "Email copy & images",
        guidance:
          "Lead with the member benefit and one clear CTA into redeem or learn-more.",
      },
      {
        material: "Website & landing page assets",
        guidance:
          "Explain how the reward works between brands without burying terms.",
      },
      {
        material: "Social assets",
        guidance:
          "Keep the customer benefit front and center; avoid one-sided brand promotion.",
      },
      {
        material: "Flyers & packaging",
        guidance:
          "Short instructions only; leave space for a QR from the Tracking step.",
      },
    ],
  },

  "growth-ecosystem": {
    campaignId: "growth-ecosystem",
    title: "Growth ecosystem",
    objective: {
      summary:
        "Join a curated multi-brand growth ecosystem where complementary brands combine reach and customer communities at larger scale.",
      partnershipValue:
        "Unlike a 1:1 exchange, the ecosystem multiplies awareness and discovery across several brands at once.",
      contribution:
        "Supports audience growth, awareness, engagement and commerce through shared placements and rotating visibility.",
      successLooksLike:
        "No single brand dominates every placement; customers discover multiple complementary brands; ecosystem destinations perform across partners once tracking is attached.",
    },
    howItWorks: [...GUIDELINE_FLOW],
    recommendedSetup:
      "Bramsy recommends rotating partner visibility across landing pages, email placements and other shared channels so that no single brand consistently receives first position.",
    audienceTargeting: {
      audiences: [
        {
          name: "Newsletter subscribers",
          why: "Scalable discovery vehicle across multiple ecosystem brands.",
        },
        {
          name: "Existing customers",
          why: "Trusted audiences respond well to curated brand introductions.",
        },
        {
          name: "Relevant customer segments",
          why: "Segment by interest so ecosystem recommendations stay relevant.",
        },
        {
          name: "Partner audiences",
          why: "Each participating brand should contribute its own relevant reach.",
        },
      ],
      note: "Bramsy recommends targeting newsletter and existing-customer audiences for this campaign, but partners can choose a different audience if it better fits their strategy.",
    },
    activation: [
      {
        channelId: "email",
        why: "Primary shared channel for rotating multi-brand visibility.",
        how: "Ecosystem features or newsletters that rotate brand order across sends.",
      },
      {
        channelId: "website",
        why: "Landing pages and modules host the multi-brand experience.",
        how: "Shared ecosystem pages and recommendation sections with rotation.",
      },
      {
        channelId: "social",
        why: "Extends ecosystem awareness beyond owned CRM.",
        how: "Coordinated posts that credit the ecosystem, not only one brand.",
      },
      {
        channelId: "packaging",
        why: "Physical placements can introduce multiple partners over time.",
        how: "Rotate which brand leads on inserts; QR comes from Tracking.",
      },
      {
        channelId: "post-purchase",
        why: "Captures customers ready for complementary discovery.",
        how: "Thank-you experiences featuring rotating ecosystem partners.",
      },
      {
        channelId: "paid",
        why: "Optional amplification for ecosystem moments.",
        how: "Promote the shared proposition with balanced brand credit.",
      },
      {
        channelId: "loyalty",
        why: "Useful when members unlock multi-brand benefits.",
        how: "Account experiences that surface rotating partner offers.",
      },
      {
        channelId: "other",
        why: "Events or partner channels may host ecosystem storytelling.",
        how: "Keep rotation intact; attach tracking in the Tracking step.",
      },
    ],
    creative: [
      {
        material: "Landing page assets",
        guidance:
          "Design for multiple brands with clear rotation variants (ABC → BCA → CAB, and so on).",
      },
      {
        material: "Email copy & images",
        guidance:
          "Feature several partners without overcrowding; rotate first position across sends.",
      },
      {
        material: "Website banners & widgets",
        guidance:
          "Keep modules scannable; leave each CTA ready for a Bramsy link in Tracking.",
      },
      {
        material: "Social & paid assets",
        guidance:
          "Communicate the ecosystem idea; avoid permanent first-position favoritism.",
      },
      {
        material: "Flyers & packaging",
        guidance:
          "Rotate lead brand across print runs; leave space for QRs from the Tracking step.",
      },
      {
        material: "Shared campaign creatives",
        guidance:
          "Establish a shared visual system so brands feel part of one ecosystem while remaining individually recognizable.",
      },
    ],
  },
};

export function getCampaignGuideline(campaignId: CampaignId): CampaignGuideline {
  return GUIDELINES[campaignId];
}

export function campaignIdFromTitle(title: string): CampaignId {
  const match = CAMPAIGN_OPTIONS.find(
    (option) => option.title.toLowerCase() === title.toLowerCase(),
  );
  return match?.id ?? "audience-exchange";
}

export function getGuidelineByCampaignTitle(title: string): CampaignGuideline {
  return getCampaignGuideline(campaignIdFromTitle(title));
}

export function channelLabel(id: ActivationChannelId): string {
  return (
    ACTIVATION_CHANNEL_OPTIONS.find((option) => option.id === id)?.label ?? id
  );
}

/** Compact workspace-facing recommendation lines (not full guideline copy). */
export function workspaceRecommendationSummaries(
  campaignId: CampaignId,
): string[] {
  switch (campaignId) {
    case "customer-reactivation":
      return [
        "Pair reactivation with a compelling partner offer",
        "Prioritize dormant customers",
        "Lead with email, loyalty and paid win-back",
      ];
    case "growth-ecosystem":
      return [
        "Rotate partner visibility across shared placements",
        "Treat the ecosystem as multi-brand, not 1:1",
        "Use email and shared landing pages as core channels",
      ];
    case "audience-exchange":
      return [
        "Each brand promotes to its own relevant audience",
        "Rotate brand prominence across materials",
        "Favor newsletter and existing-customer introductions",
      ];
    case "partner-bundle":
      return [
        "Balance brand visibility on shared creatives",
        "Place the bundle on product, cart or post-purchase",
        "Target recent purchasers first",
      ];
    case "partner-rewards":
      return [
        "Anchor rewards in loyalty / account experiences",
        "Reinforce with member email",
        "Keep reciprocal brand credit clear",
      ];
  }
}

export function visibilityRotationLabel(
  scaleId: PartnershipScaleId,
): string {
  return VISIBILITY_ROTATION[scaleId].pattern;
}
