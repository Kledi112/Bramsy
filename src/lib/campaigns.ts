export type CampaignStatus =
  | "setting-up"
  | "ready-to-launch"
  | "live"
  | "completed";

export type PartnerLogo = {
  name: string;
  src?: string;
  initial?: string;
};

export type TaskStatus =
  | "to-do"
  | "in-progress"
  | "waiting-for-partner"
  | "complete";

export type WorkspaceTask = {
  id: string;
  label: string;
  status: TaskStatus;
};

export type WorkspaceAsset = {
  id: string;
  label: string;
  status: TaskStatus;
};

export type TrackingLink = {
  id: string;
  name: string;
  destination: string;
  channel: string;
  createdBy: string;
  clicks: number;
  visits: number;
  scans?: number;
};

export type ActivityItem = {
  id: string;
  label: string;
  when: string;
  group: "today" | "yesterday" | "earlier";
};

export type WorkspaceComment = {
  id: string;
  author: "you" | "partner";
  authorName: string;
  body: string;
  attachedTo: string;
};

export type CampaignWorkspace = {
  objective: string;
  scaleLabel: string;
  market: string;
  audience: string;
  startDate: string;
  endDate: string;
  yourChannels: string[];
  partnerChannels: string[];
  /** Present when scale is 3+ brands */
  partner2Channels?: string[];
  yourTasks: WorkspaceTask[];
  partnerTasks: WorkspaceTask[];
  partner2Tasks?: WorkspaceTask[];
  yourAssets: WorkspaceAsset[];
  partnerAssets: WorkspaceAsset[];
  partner2Assets?: WorkspaceAsset[];
  yourNextStep: string;
  waitingForPartner: string | null;
  progressSteps: { id: string; label: string; state: "done" | "current" | "upcoming" }[];
  trackingLinks: TrackingLink[];
  activity: ActivityItem[];
  comments: WorkspaceComment[];
  channelPerformance?: {
    emailReached?: string;
    emailDelta?: string;
    websiteVisits?: string;
    websiteDelta?: string;
  };
  /** Absolute contribution used for per-brand comparison charts */
  brandShare?: {
    byBrand: {
      name: string;
      reach: number;
      clicks: number;
      scans: number;
    }[];
  };
  clicks?: string;
  visits?: string;
  scans?: string;
  /** Days remaining while live; omit when not applicable */
  daysRemaining?: number;
  partnershipHealth?: {
    score: number;
    label: "Healthy" | "Needs attention" | "At risk";
    reason: string;
  };
  /** Shown when status is completed */
  partnershipInsights?: {
    bestChannel: string;
    bestAsset: string;
    bestActivation: string;
    audienceResponse: string;
    healthSummary: string;
  };
};

export type Campaign = {
  id: string;
  type: string;
  partnerLabel: string;
  /** Your brand first, then partner brand(s) */
  logos: PartnerLogo[];
  status: CampaignStatus;
  /** Partnership progress score out of 10 */
  progressScore: number;
  /** Channels · brand count · region */
  meta: string;
  audienceReached?: string;
  engagement?: string;
  launchDate?: string;
  setupPercent?: number;
  workspace: CampaignWorkspace;
};

function baseWorkspace(
  overrides: Partial<CampaignWorkspace> &
    Pick<
      CampaignWorkspace,
      | "objective"
      | "scaleLabel"
      | "market"
      | "audience"
      | "startDate"
      | "endDate"
      | "yourChannels"
      | "partnerChannels"
    >,
): CampaignWorkspace {
  return {
    yourTasks: [],
    partnerTasks: [],
    yourAssets: [],
    partnerAssets: [],
    yourNextStep: "Review campaign setup",
    waitingForPartner: null,
    progressSteps: [
      { id: "reconfirm", label: "Reconfirm setup", state: "done" },
      { id: "recommend", label: "Recommendations", state: "done" },
      { id: "configure", label: "Audience & activation", state: "current" },
      { id: "materials", label: "Materials", state: "upcoming" },
      { id: "tracking", label: "Tracking", state: "upcoming" },
      { id: "plan", label: "Plan launch", state: "upcoming" },
      { id: "check", label: "Launch check", state: "upcoming" },
      { id: "live", label: "Live", state: "upcoming" },
    ],
    trackingLinks: [],
    activity: [],
    comments: [],
    ...overrides,
  };
}

/** Placeholder until campaigns are loaded from the API. */
export const PLACEHOLDER_CAMPAIGNS: Campaign[] = [
  {
    id: "2154",
    type: "Growth ecosystem",
    partnerLabel: "Natural Lab × Viva Collective × Orbit Goods",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Viva Collective", src: "/logos/viva-collective.png" },
      { name: "Orbit Goods", src: "/logos/orbit-goods.png" },
    ],
    status: "live",
    progressScore: 9,
    meta: "Email + Social + Website · 3 brands · Benelux",
    audienceReached: "68.2K",
    engagement: "4.1K",
    workspace: baseWorkspace({
      objective:
        "Grow together as a complementary brand ecosystem across shared audiences.",
      scaleLabel: "3 brands",
      market: "Benelux",
      audience: "Women 24–42 · lifestyle + wellness",
      startDate: "2 Jun",
      endDate: "30 Sep",
      yourChannels: ["Email", "Website", "Social media"],
      partnerChannels: ["Email", "Social media", "Packaging"],
      partner2Channels: ["Website", "Social media", "Paid advertising"],
      yourNextStep: "Review weekly ecosystem report",
      waitingForPartner: "Orbit Goods has not yet published the paid ads set.",
      daysRemaining: 53,
      partnershipHealth: {
        score: 8.7,
        label: "Healthy",
        reason:
          "Healthy — all three brands are active; one partner still has a delayed ad set.",
      },
      progressSteps: [
        { id: "reconfirm", label: "Reconfirm setup", state: "done" },
        { id: "recommend", label: "Recommendations", state: "done" },
        { id: "configure", label: "Audience & activation", state: "done" },
        { id: "materials", label: "Materials", state: "done" },
        { id: "tracking", label: "Tracking", state: "done" },
        { id: "plan", label: "Plan launch", state: "done" },
        { id: "check", label: "Launch check", state: "done" },
        { id: "live", label: "Live", state: "current" },
      ],
      yourTasks: [
        { id: "yt1", label: "Approve shared campaign brief", status: "complete" },
        { id: "yt2", label: "Publish email feature", status: "complete" },
        { id: "yt3", label: "Update website partner strip", status: "complete" },
        { id: "yt4", label: "Review weekly ecosystem report", status: "to-do" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Upload lifestyle creatives", status: "complete" },
        { id: "pt2", label: "Approve cross-promo copy", status: "complete" },
        { id: "pt3", label: "Ship packaging insert", status: "complete" },
        { id: "pt4", label: "Schedule next social post", status: "in-progress" },
      ],
      partner2Tasks: [
        { id: "p2t1", label: "Launch paid ads set", status: "in-progress" },
        { id: "p2t2", label: "Approve website placement", status: "complete" },
        { id: "p2t3", label: "Share weekly performance notes", status: "to-do" },
      ],
      yourAssets: [
        { id: "ya1", label: "Campaign brief", status: "complete" },
        { id: "ya2", label: "Email creatives", status: "complete" },
        { id: "ya3", label: "Website strip", status: "complete" },
        { id: "ya4", label: "Tracking links", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Lifestyle images", status: "complete" },
        { id: "pa2", label: "Social copy", status: "complete" },
        { id: "pa3", label: "Packaging insert art", status: "complete" },
        { id: "pa4", label: "Tracking links", status: "complete" },
      ],
      partner2Assets: [
        { id: "p2a1", label: "Paid ads creatives", status: "in-progress" },
        { id: "p2a2", label: "Website module", status: "complete" },
        { id: "p2a3", label: "Tracking links", status: "complete" },
      ],
      trackingLinks: [
        {
          id: "tl1",
          name: "Natural Lab email CTA",
          destination: "naturallab.com/ecosystem?bramsy=nl-email",
          channel: "Email",
          createdBy: "You",
          clicks: 1680,
          visits: 1320,
        },
        {
          id: "tl2",
          name: "Viva social story",
          destination: "vivacollective.com/partners?bramsy=viva-social",
          channel: "Social media",
          createdBy: "Viva Collective",
          clicks: 1120,
          visits: 940,
          scans: 90,
        },
        {
          id: "tl3",
          name: "Orbit website module",
          destination: "orbitgoods.com/collab?bramsy=orbit-web",
          channel: "Website",
          createdBy: "Orbit Goods",
          clicks: 980,
          visits: 810,
          scans: 210,
        },
      ],
      channelPerformance: {
        emailReached: "31.2K",
        emailDelta: "+14%",
        websiteVisits: "22.6K",
        websiteDelta: "+11%",
      },
      brandShare: {
        byBrand: [
          { name: "Natural Lab", reach: 31200, clicks: 1680, scans: 120 },
          { name: "Viva Collective", reach: 21400, clicks: 1120, scans: 90 },
          { name: "Orbit Goods", reach: 15600, clicks: 980, scans: 210 },
        ],
      },
      clicks: "3.8K",
      visits: "3.1K",
      scans: "420",
      activity: [
        {
          id: "a1",
          label: "Viva Collective scheduled next social post",
          when: "Today · 09:40",
          group: "today",
        },
        {
          id: "a2",
          label: "Orbit Goods uploaded paid ads draft",
          when: "Yesterday · 18:12",
          group: "yesterday",
        },
        {
          id: "a3",
          label: "Packaging insert shipped by Viva",
          when: "12 Jun",
          group: "earlier",
        },
        {
          id: "a4",
          label: "3-brand campaign launched",
          when: "2 Jun",
          group: "earlier",
        },
      ],
      comments: [
        {
          id: "c1",
          author: "partner",
          authorName: "Viva Collective",
          body: "Can Orbit take the paid placement this week while we focus on packaging?",
          attachedTo: "Activation plan",
        },
        {
          id: "c2",
          author: "you",
          authorName: "You",
          body: "Yes — let's rotate prominence as planned.",
          attachedTo: "Activation plan",
        },
      ],
    }),
  },
  {
    id: "2146",
    type: "Partner audience exchange",
    partnerLabel: "Natural Lab × Wellness partner",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Wellness partner", initial: "W" },
    ],
    status: "live",
    progressScore: 8,
    meta: "Email + Website · 2 brands · Germany",
    audienceReached: "42.8K",
    engagement: "2.4K",
    workspace: baseWorkspace({
      objective: "Reach each other's relevant customer audiences.",
      scaleLabel: "2 brands",
      market: "Germany",
      audience: "Women 25–40",
      startDate: "13 May",
      endDate: "31 Aug",
      yourChannels: ["Email", "Website", "Packaging"],
      partnerChannels: ["Email", "Website", "Social media"],
      yourNextStep: "Review weekly report",
      waitingForPartner: "Partner has not yet uploaded Q3 creatives.",
      daysRemaining: 72,
      partnershipHealth: {
        score: 8.4,
        label: "Healthy",
        reason:
          "Healthy — both brands are active and campaign performance is on track.",
      },
      progressSteps: [
        { id: "reconfirm", label: "Reconfirm setup", state: "done" },
        { id: "recommend", label: "Recommendations", state: "done" },
        { id: "configure", label: "Audience & activation", state: "done" },
        { id: "materials", label: "Materials", state: "done" },
        { id: "tracking", label: "Tracking", state: "done" },
        { id: "plan", label: "Plan launch", state: "done" },
        { id: "check", label: "Launch check", state: "done" },
        { id: "live", label: "Live", state: "current" },
      ],
      yourTasks: [
        { id: "yt1", label: "Approve partner promotion", status: "complete" },
        { id: "yt2", label: "Add campaign link", status: "complete" },
        { id: "yt3", label: "Upload campaign image", status: "complete" },
        { id: "yt4", label: "Review weekly report", status: "to-do" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Upload product image", status: "complete" },
        { id: "pt2", label: "Approve email copy", status: "complete" },
        { id: "pt3", label: "Add partner promotion", status: "complete" },
        { id: "pt4", label: "Upload Q3 creatives", status: "in-progress" },
      ],
      yourAssets: [
        { id: "ya1", label: "Campaign copy", status: "complete" },
        { id: "ya2", label: "Images", status: "complete" },
        { id: "ya3", label: "Tracking links", status: "complete" },
        { id: "ya4", label: "QR codes", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Copy", status: "complete" },
        { id: "pa2", label: "Images", status: "in-progress" },
        { id: "pa3", label: "Tracking links", status: "complete" },
        { id: "pa4", label: "QR codes", status: "complete" },
      ],
      trackingLinks: [
        {
          id: "tl1",
          name: "Wellness email CTA",
          destination: "naturallab.com/partner?bramsy=wl-email",
          channel: "Email",
          createdBy: "You",
          clicks: 1240,
          visits: 980,
        },
        {
          id: "tl2",
          name: "Website widget",
          destination: "wellness.co/discover?bramsy=nl-web",
          channel: "Website",
          createdBy: "Partner",
          clicks: 860,
          visits: 720,
          scans: 140,
        },
      ],
      channelPerformance: {
        emailReached: "28.4K",
        emailDelta: "+12%",
        websiteVisits: "14.4K",
        websiteDelta: "+9%",
      },
      brandShare: {
        byBrand: [
          { name: "Natural Lab", reach: 30000, clicks: 1240, scans: 180 },
          { name: "Wellness partner", reach: 12800, clicks: 860, scans: 140 },
        ],
      },
      clicks: "2.1K",
      visits: "1.7K",
      scans: "320",
      activity: [
        {
          id: "a1",
          label: "Asset pack approved by Wellness",
          when: "Today · 10:24",
          group: "today",
        },
        {
          id: "a2",
          label: "Email send #2 scheduled",
          when: "Yesterday · 16:02",
          group: "yesterday",
        },
        {
          id: "a3",
          label: "Website widget live",
          when: "20 May",
          group: "earlier",
        },
        {
          id: "a4",
          label: "Campaign launched",
          when: "13 May",
          group: "earlier",
        },
      ],
      comments: [
        {
          id: "c1",
          author: "partner",
          authorName: "Wellness",
          body: "Can we change the CTA to Discover the collection?",
          attachedTo: "Campaign email",
        },
        {
          id: "c2",
          author: "you",
          authorName: "You",
          body: "Approved.",
          attachedTo: "Campaign email",
        },
      ],
    }),
  },
  {
    id: "2147",
    type: "Partner bundle",
    partnerLabel: "Natural Lab × Grove Home",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Grove Home", initial: "G" },
    ],
    status: "live",
    progressScore: 9,
    meta: "Website + Email · 2 brands · Germany",
    audienceReached: "38.1K",
    engagement: "3.1K",
    workspace: baseWorkspace({
      objective: "Combine complementary products into a shared offer.",
      scaleLabel: "2 brands",
      market: "Germany",
      audience: "Home & wellness · 28–45",
      startDate: "1 Jun",
      endDate: "30 Sep",
      yourChannels: ["Website", "Email"],
      partnerChannels: ["Website", "Email"],
      yourNextStep: "Confirm bundle price on product page",
      waitingForPartner: null,
      progressSteps: [
        { id: "agreed", label: "Partnership agreed", state: "done" },
        { id: "created", label: "Campaign created", state: "done" },
        { id: "channels", label: "Activation channels selected", state: "done" },
        { id: "assets", label: "Assets prepared", state: "done" },
        { id: "ready", label: "Ready to launch", state: "done" },
        { id: "live", label: "Campaign live", state: "current" },
      ],
      yourTasks: [
        { id: "yt1", label: "Confirm bundle products", status: "complete" },
        { id: "yt2", label: "Upload product images", status: "complete" },
        { id: "yt3", label: "Confirm bundle price", status: "in-progress" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Approve bundle name", status: "complete" },
        { id: "pt2", label: "Add landing page", status: "complete" },
        { id: "pt3", label: "Confirm availability", status: "complete" },
      ],
      yourAssets: [
        { id: "ya1", label: "Product images", status: "complete" },
        { id: "ya2", label: "Descriptions", status: "complete" },
        { id: "ya3", label: "Email copy", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Product images", status: "complete" },
        { id: "pa2", label: "Landing page", status: "complete" },
        { id: "pa3", label: "Tracking links", status: "complete" },
      ],
      trackingLinks: [
        {
          id: "tl1",
          name: "Bundle landing",
          destination: "naturallab.com/bundle-grove?bramsy=gb",
          channel: "Website",
          createdBy: "You",
          clicks: 980,
          visits: 840,
        },
      ],
      channelPerformance: {
        emailReached: "22.1K",
        emailDelta: "+6%",
        websiteVisits: "16.0K",
        websiteDelta: "+11%",
      },
      brandShare: {
        byBrand: [
          { name: "Natural Lab", reach: 26600, clicks: 1260, scans: 40 },
          { name: "Grove Home", reach: 11500, clicks: 540, scans: 20 },
        ],
      },
      clicks: "1.8K",
      visits: "1.5K",
      daysRemaining: 54,
      partnershipHealth: {
        score: 9.1,
        label: "Healthy",
        reason:
          "Healthy — both brands are active and campaign performance is on track.",
      },
      activity: [
        {
          id: "a1",
          label: "Bundle page updated",
          when: "Today · 09:10",
          group: "today",
        },
        {
          id: "a2",
          label: "Campaign launched",
          when: "1 Jun",
          group: "earlier",
        },
      ],
      comments: [
        {
          id: "c1",
          author: "you",
          authorName: "You",
          body: "Price confirmed at €48.",
          attachedTo: "Bundle setup",
        },
      ],
    }),
  },
  {
    id: "2148",
    type: "Partner audience exchange",
    partnerLabel: "Natural Lab × Pulse Athletics",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Pulse Athletics", initial: "P" },
    ],
    status: "live",
    progressScore: 7,
    meta: "Social + Email · 2 brands · Netherlands",
    audienceReached: "29.4K",
    engagement: "1.8K",
    workspace: baseWorkspace({
      objective: "Reach each other's relevant customer audiences.",
      scaleLabel: "2 brands",
      market: "Netherlands",
      audience: "Active lifestyle · 22–40",
      startDate: "20 May",
      endDate: "20 Aug",
      yourChannels: ["Email", "Social media"],
      partnerChannels: ["Social media", "Email"],
      yourNextStep: "Schedule next social post",
      waitingForPartner: "Partner is finalizing social creatives.",
      progressSteps: [
        { id: "agreed", label: "Partnership agreed", state: "done" },
        { id: "created", label: "Campaign created", state: "done" },
        { id: "channels", label: "Activation channels selected", state: "done" },
        { id: "assets", label: "Assets prepared", state: "done" },
        { id: "ready", label: "Ready to launch", state: "done" },
        { id: "live", label: "Campaign live", state: "current" },
      ],
      yourTasks: [
        { id: "yt1", label: "Approve social copy", status: "complete" },
        { id: "yt2", label: "Add tracking link", status: "complete" },
        { id: "yt3", label: "Schedule next social post", status: "to-do" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Upload social creatives", status: "in-progress" },
        { id: "pt2", label: "Approve email copy", status: "complete" },
      ],
      yourAssets: [
        { id: "ya1", label: "Campaign copy", status: "complete" },
        { id: "ya2", label: "Tracking links", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Images", status: "in-progress" },
        { id: "pa2", label: "Tracking links", status: "complete" },
      ],
      trackingLinks: [
        {
          id: "tl1",
          name: "Pulse IG bio",
          destination: "naturallab.com/pulse?bramsy=ig",
          channel: "Social",
          createdBy: "Partner",
          clicks: 640,
          visits: 510,
        },
      ],
      channelPerformance: {
        emailReached: "18.2K",
        emailDelta: "+4%",
        websiteVisits: "11.2K",
        websiteDelta: "+7%",
      },
      brandShare: {
        byBrand: [
          { name: "Natural Lab", reach: 17600, clicks: 640, scans: 90 },
          { name: "Pulse Athletics", reach: 11800, clicks: 460, scans: 70 },
        ],
      },
      clicks: "1.1K",
      visits: "0.9K",
      activity: [
        {
          id: "a1",
          label: "Tracking link created",
          when: "Yesterday · 11:40",
          group: "yesterday",
        },
      ],
      comments: [],
    }),
  },
  {
    id: "2149",
    type: "Partner rewards",
    partnerLabel: "Natural Lab × Lumen Coffee",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Lumen Coffee", initial: "L" },
    ],
    status: "live",
    progressScore: 8,
    meta: "Loyalty + Email · 2 brands · Germany",
    audienceReached: "21.6K",
    engagement: "1.5K",
    workspace: baseWorkspace({
      objective: "Create shared rewards across complementary communities.",
      scaleLabel: "2 brands",
      market: "Germany",
      audience: "Café & skincare overlap · 25–40",
      startDate: "5 Jun",
      endDate: "5 Sep",
      yourChannels: ["Loyalty", "Email"],
      partnerChannels: ["Loyalty", "Email"],
      yourNextStep: "Check code redemptions this week",
      waitingForPartner: null,
      progressSteps: [
        { id: "agreed", label: "Partnership agreed", state: "done" },
        { id: "created", label: "Campaign created", state: "done" },
        { id: "channels", label: "Activation channels selected", state: "done" },
        { id: "assets", label: "Assets prepared", state: "done" },
        { id: "ready", label: "Ready to launch", state: "done" },
        { id: "live", label: "Campaign live", state: "current" },
      ],
      yourTasks: [
        { id: "yt1", label: "Confirm reward type", status: "complete" },
        { id: "yt2", label: "Publish gift codes", status: "complete" },
        { id: "yt3", label: "Check redemptions", status: "to-do" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Approve offer copy", status: "complete" },
        { id: "pt2", label: "Add loyalty placement", status: "complete" },
      ],
      yourAssets: [
        { id: "ya1", label: "Offer copy", status: "complete" },
        { id: "ya2", label: "Discount codes", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Loyalty placement", status: "complete" },
        { id: "pa2", label: "QR codes", status: "complete" },
      ],
      trackingLinks: [
        {
          id: "tl1",
          name: "Reward claim",
          destination: "naturallab.com/lumen-reward?bramsy=rw",
          channel: "Loyalty",
          createdBy: "You",
          clicks: 520,
          visits: 480,
          scans: 210,
        },
      ],
      brandShare: {
        byBrand: [
          { name: "Natural Lab", reach: 13000, clicks: 520, scans: 120 },
          { name: "Lumen Coffee", reach: 8600, clicks: 380, scans: 90 },
        ],
      },
      clicks: "0.9K",
      visits: "0.8K",
      scans: "210",
      activity: [
        {
          id: "a1",
          label: "120 codes redeemed",
          when: "Today · 08:55",
          group: "today",
        },
      ],
      comments: [],
    }),
  },
  {
    id: "2150",
    type: "Customer reactivation",
    partnerLabel: "Natural Lab × North Trail",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "North Trail", initial: "N" },
    ],
    status: "live",
    progressScore: 6,
    meta: "Email + Post-purchase · 2 brands · Austria",
    audienceReached: "18.2K",
    engagement: "0.9K",
    workspace: baseWorkspace({
      objective: "Bring existing customers back through a partner offer.",
      scaleLabel: "2 brands",
      market: "Austria",
      audience: "Lapsed buyers · 90–180 days",
      startDate: "10 Jun",
      endDate: "10 Aug",
      yourChannels: ["Email", "Post-purchase"],
      partnerChannels: ["Email", "Loyalty"],
      yourNextStep: "Send second reactivation email",
      waitingForPartner: null,
      progressSteps: [
        { id: "agreed", label: "Partnership agreed", state: "done" },
        { id: "created", label: "Campaign created", state: "done" },
        { id: "channels", label: "Activation channels selected", state: "done" },
        { id: "assets", label: "Assets prepared", state: "done" },
        { id: "ready", label: "Ready to launch", state: "done" },
        { id: "live", label: "Campaign live", state: "current" },
      ],
      yourTasks: [
        { id: "yt1", label: "Define reactivation offer", status: "complete" },
        { id: "yt2", label: "Send first email", status: "complete" },
        { id: "yt3", label: "Send second email", status: "to-do" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Approve offer", status: "complete" },
        { id: "pt2", label: "Provide product images", status: "complete" },
      ],
      yourAssets: [
        { id: "ya1", label: "Email copy", status: "complete" },
        { id: "ya2", label: "Tracking links", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Offer details", status: "complete" },
        { id: "pa2", label: "Images", status: "complete" },
      ],
      trackingLinks: [
        {
          id: "tl1",
          name: "Reactivation email",
          destination: "naturallab.com/north-trail?bramsy=react",
          channel: "Email",
          createdBy: "You",
          clicks: 410,
          visits: 360,
        },
      ],
      brandShare: {
        byBrand: [
          { name: "Natural Lab", reach: 10900, clicks: 410, scans: 30 },
          { name: "North Trail", reach: 7300, clicks: 190, scans: 20 },
        ],
      },
      clicks: "0.6K",
      visits: "0.5K",
      activity: [
        {
          id: "a1",
          label: "First reactivation email sent",
          when: "Yesterday · 14:20",
          group: "yesterday",
        },
      ],
      comments: [],
    }),
  },
  {
    id: "2151",
    type: "Partner bundle",
    partnerLabel: "Natural Lab × Viva Collective",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Viva Collective", src: "/logos/viva-collective.png" },
    ],
    status: "ready-to-launch",
    progressScore: 6,
    meta: "Website + Email + Packaging · 2 brands · Germany",
    launchDate: "18 Aug 2026",
    workspace: baseWorkspace({
      objective: "Combine complementary products into a shared offer.",
      scaleLabel: "2 brands",
      market: "Germany",
      audience: "Lifestyle · women 25–40",
      startDate: "18 Aug",
      endDate: "18 Sep",
      yourChannels: ["Website", "Email", "Packaging"],
      partnerChannels: ["Website", "Email"],
      yourNextStep: "Final review of bundle landing page",
      waitingForPartner: null,
      partnershipHealth: {
        score: 7.5,
        label: "Healthy",
        reason: "Healthy — setup is nearly complete and both brands are on track.",
      },
      progressSteps: [
        { id: "reconfirm", label: "Reconfirm setup", state: "done" },
        { id: "recommend", label: "Recommendations", state: "done" },
        { id: "configure", label: "Audience & activation", state: "done" },
        { id: "materials", label: "Materials", state: "done" },
        { id: "tracking", label: "Tracking", state: "done" },
        { id: "plan", label: "Plan launch", state: "done" },
        { id: "check", label: "Launch check", state: "current" },
        { id: "live", label: "Live", state: "upcoming" },
      ],
      yourTasks: [
        { id: "yt1", label: "Confirm bundle products", status: "complete" },
        { id: "yt2", label: "Upload packaging QR", status: "complete" },
        { id: "yt3", label: "Final landing page review", status: "to-do" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Approve bundle price", status: "complete" },
        { id: "pt2", label: "Confirm launch date", status: "complete" },
      ],
      yourAssets: [
        { id: "ya1", label: "Product images", status: "complete" },
        { id: "ya2", label: "QR codes", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Descriptions", status: "complete" },
        { id: "pa2", label: "Email copy", status: "complete" },
      ],
      trackingLinks: [
        {
          id: "tl1",
          name: "Bundle launch",
          destination: "naturallab.com/viva-bundle?bramsy=pre",
          channel: "Website",
          createdBy: "You",
          clicks: 0,
          visits: 0,
        },
      ],
      activity: [
        {
          id: "a1",
          label: "Campaign marked Ready to launch",
          when: "Today · 12:05",
          group: "today",
        },
      ],
      comments: [
        {
          id: "c1",
          author: "partner",
          authorName: "Viva",
          body: "Landing page looks good — ready when you are.",
          attachedTo: "Bundle setup",
        },
      ],
    }),
  },
  {
    id: "2152",
    type: "Customer reactivation",
    partnerLabel: "Natural Lab × Orbit Goods",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Orbit Goods", src: "/logos/orbit-goods.png" },
    ],
    status: "ready-to-launch",
    progressScore: 5,
    meta: "Email + Social · 2 brands · Germany",
    launchDate: "25 Aug 2026",
    workspace: baseWorkspace({
      objective: "Bring existing customers back through a partner offer.",
      scaleLabel: "2 brands",
      market: "Germany",
      audience: "Lapsed buyers · 60–120 days",
      startDate: "25 Aug",
      endDate: "25 Sep",
      yourChannels: ["Email", "Social media"],
      partnerChannels: ["Email", "Social media"],
      yourNextStep: "Confirm email send window",
      waitingForPartner: "Partner is approving the offer message.",
      partnershipHealth: {
        score: 6.8,
        label: "Needs attention",
        reason:
          "Needs attention — partner offer approval is still pending before launch.",
      },
      progressSteps: [
        { id: "reconfirm", label: "Reconfirm setup", state: "done" },
        { id: "recommend", label: "Recommendations", state: "done" },
        { id: "configure", label: "Audience & activation", state: "done" },
        { id: "materials", label: "Materials", state: "done" },
        { id: "tracking", label: "Tracking", state: "done" },
        { id: "plan", label: "Plan launch", state: "current" },
        { id: "check", label: "Launch check", state: "upcoming" },
        { id: "live", label: "Live", state: "upcoming" },
      ],
      yourTasks: [
        { id: "yt1", label: "Define offer", status: "complete" },
        { id: "yt2", label: "Confirm email send window", status: "to-do" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Approve offer message", status: "waiting-for-partner" },
        { id: "pt2", label: "Provide social assets", status: "complete" },
      ],
      yourAssets: [
        { id: "ya1", label: "Email copy", status: "complete" },
        { id: "ya2", label: "Tracking links", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Offer details", status: "in-progress" },
        { id: "pa2", label: "Images", status: "complete" },
      ],
      trackingLinks: [],
      activity: [
        {
          id: "a1",
          label: "Launch date set to 25 Aug",
          when: "Yesterday · 17:30",
          group: "yesterday",
        },
      ],
      comments: [],
    }),
  },
  {
    id: "2153",
    type: "Partner rewards",
    partnerLabel: "Natural Lab × Funkie × Viva Collective",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Funkie", initial: "F" },
      { name: "Viva Collective", src: "/logos/viva-collective.png" },
    ],
    status: "setting-up",
    progressScore: 7,
    meta: "3 brands · Germany",
    setupPercent: 72,
    workspace: baseWorkspace({
      objective: "Create shared rewards across complementary communities.",
      scaleLabel: "3 brands",
      market: "Germany",
      audience: "F&B + wellness · 22–38",
      startDate: "1 Sep",
      endDate: "30 Sep",
      yourChannels: ["Email", "Loyalty"],
      partnerChannels: ["Email", "Social media"],
      partner2Channels: ["Website", "Social media"],
      yourNextStep: "Add your campaign tracking link",
      waitingForPartner: "Funkie has not yet approved the landing page.",
      partnershipHealth: {
        score: 6.2,
        label: "Needs attention",
        reason:
          "Needs attention — partner assets are delayed and tracking is not fully configured.",
      },
      progressSteps: [
        { id: "reconfirm", label: "Reconfirm setup", state: "done" },
        { id: "recommend", label: "Recommendations", state: "done" },
        { id: "configure", label: "Audience & activation", state: "done" },
        { id: "materials", label: "Materials", state: "current" },
        { id: "tracking", label: "Tracking", state: "upcoming" },
        { id: "plan", label: "Plan launch", state: "upcoming" },
        { id: "check", label: "Launch check", state: "upcoming" },
        { id: "live", label: "Live", state: "upcoming" },
      ],
      yourTasks: [
        { id: "yt1", label: "Approve partner promotion", status: "complete" },
        { id: "yt2", label: "Add campaign link", status: "to-do" },
        { id: "yt3", label: "Upload campaign image", status: "in-progress" },
        { id: "yt4", label: "Confirm launch date", status: "waiting-for-partner" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Upload product image", status: "complete" },
        { id: "pt2", label: "Approve email copy", status: "in-progress" },
        { id: "pt3", label: "Add partner promotion", status: "to-do" },
        { id: "pt4", label: "Confirm launch", status: "to-do" },
      ],
      partner2Tasks: [
        { id: "p2t1", label: "Confirm social placement", status: "to-do" },
        { id: "p2t2", label: "Share brand guidelines", status: "complete" },
      ],
      yourAssets: [
        { id: "ya1", label: "Campaign copy", status: "complete" },
        { id: "ya2", label: "Images", status: "in-progress" },
        { id: "ya3", label: "Tracking links", status: "to-do" },
        { id: "ya4", label: "QR codes", status: "to-do" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Copy", status: "in-progress" },
        { id: "pa2", label: "Images", status: "complete" },
        { id: "pa3", label: "Tracking links", status: "to-do" },
        { id: "pa4", label: "QR codes", status: "to-do" },
      ],
      partner2Assets: [
        { id: "p2a1", label: "Social creatives", status: "to-do" },
        { id: "p2a2", label: "Brand kit", status: "complete" },
      ],
      trackingLinks: [],
      activity: [
        {
          id: "a1",
          label: "You uploaded campaign image",
          when: "Today · 11:18",
          group: "today",
        },
        {
          id: "a2",
          label: "Funkie approved reward type",
          when: "Yesterday · 15:44",
          group: "yesterday",
        },
        {
          id: "a3",
          label: "Campaign created",
          when: "17 Aug",
          group: "earlier",
        },
      ],
      comments: [
        {
          id: "c1",
          author: "partner",
          authorName: "Funkie",
          body: "Can we change the CTA to Discover the collection?",
          attachedTo: "Campaign email",
        },
        {
          id: "c2",
          author: "you",
          authorName: "You",
          body: "Approved.",
          attachedTo: "Campaign email",
        },
      ],
    }),
  },
  {
    id: "2155",
    type: "Partner audience exchange",
    partnerLabel: "Natural Lab × Lumen Coffee",
    logos: [
      { name: "Natural Lab", src: "/logos/natural-lab.png" },
      { name: "Lumen Coffee", initial: "L" },
    ],
    status: "completed",
    progressScore: 9,
    meta: "Email + Website · 2 brands · Germany",
    audienceReached: "56.4K",
    engagement: "4.1K",
    workspace: baseWorkspace({
      objective: "Reach each other's relevant customer audiences.",
      scaleLabel: "2 brands",
      market: "Germany",
      audience: "Women 25–40 · café & skincare overlap",
      startDate: "1 Apr",
      endDate: "30 Jun",
      yourChannels: ["Email", "Website"],
      partnerChannels: ["Email", "Website", "Loyalty"],
      yourNextStep: "Create another campaign with Lumen Coffee",
      waitingForPartner: null,
      partnershipHealth: {
        score: 9.2,
        label: "Healthy",
        reason:
          "Healthy — both brands stayed active and audience response exceeded the plan.",
      },
      partnershipInsights: {
        bestChannel: "Email — drove 62% of total clicks",
        bestAsset: "Partner welcome email with café offer",
        bestActivation: "Newsletter placement in week 3",
        audienceResponse:
          "Strong open and click-through among skincare newsletter subscribers",
        healthSummary:
          "Partnership health 9.2/10 — clear mutual value and on-time delivery from both brands.",
      },
      progressSteps: [
        { id: "reconfirm", label: "Reconfirm setup", state: "done" },
        { id: "recommend", label: "Recommendations", state: "done" },
        { id: "configure", label: "Audience & activation", state: "done" },
        { id: "materials", label: "Materials", state: "done" },
        { id: "tracking", label: "Tracking", state: "done" },
        { id: "plan", label: "Plan launch", state: "done" },
        { id: "check", label: "Launch check", state: "done" },
        { id: "live", label: "Completed", state: "done" },
      ],
      yourTasks: [
        { id: "yt1", label: "Approve partner promotion", status: "complete" },
        { id: "yt2", label: "Send final results summary", status: "complete" },
        { id: "yt3", label: "Archive campaign assets", status: "complete" },
      ],
      partnerTasks: [
        { id: "pt1", label: "Approve email copy", status: "complete" },
        { id: "pt2", label: "Confirm loyalty placement", status: "complete" },
        { id: "pt3", label: "Share end-of-campaign notes", status: "complete" },
      ],
      yourAssets: [
        { id: "ya1", label: "Campaign copy", status: "complete" },
        { id: "ya2", label: "Images", status: "complete" },
        { id: "ya3", label: "Tracking links", status: "complete" },
        { id: "ya4", label: "Results PDF", status: "complete" },
      ],
      partnerAssets: [
        { id: "pa1", label: "Copy", status: "complete" },
        { id: "pa2", label: "Images", status: "complete" },
        { id: "pa3", label: "Loyalty placement", status: "complete" },
        { id: "pa4", label: "Tracking links", status: "complete" },
      ],
      trackingLinks: [
        {
          id: "tl1",
          name: "Lumen email CTA",
          destination: "naturallab.com/lumen?bramsy=lm-email",
          channel: "Email",
          createdBy: "You",
          clicks: 2140,
          visits: 1780,
        },
        {
          id: "tl2",
          name: "Website widget",
          destination: "lumencoffee.com/discover?bramsy=nl-web",
          channel: "Website",
          createdBy: "Partner",
          clicks: 1320,
          visits: 1105,
          scans: 84,
        },
      ],
      channelPerformance: {
        emailReached: "38.6K",
        emailDelta: "+18%",
        websiteVisits: "17.8K",
        websiteDelta: "+12%",
      },
      brandShare: {
        byBrand: [
          { name: "Natural Lab", reach: 33800, clicks: 2140, scans: 40 },
          { name: "Lumen Coffee", reach: 22600, clicks: 1320, scans: 44 },
        ],
      },
      clicks: "3.5K",
      visits: "2.9K",
      scans: "84",
      activity: [
        {
          id: "a1",
          label: "Campaign marked Completed",
          when: "30 Jun · 18:00",
          group: "earlier",
        },
        {
          id: "a2",
          label: "Final performance report shared",
          when: "1 Jul · 09:12",
          group: "earlier",
        },
        {
          id: "a3",
          label: "Results PDF archived",
          when: "2 Jul · 11:40",
          group: "earlier",
        },
      ],
      comments: [
        {
          id: "c1",
          author: "partner",
          authorName: "Lumen",
          body: "Great run — happy to plan a follow-up for autumn.",
          attachedTo: "Campaign results",
        },
        {
          id: "c2",
          author: "you",
          authorName: "You",
          body: "Agreed. Let's start from this partnership.",
          attachedTo: "Campaign results",
        },
      ],
    }),
  },
];

export function getCampaignById(campaignId: string): Campaign | undefined {
  return PLACEHOLDER_CAMPAIGNS.find((c) => c.id === campaignId);
}

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  "to-do": "To do",
  "in-progress": "In progress",
  "waiting-for-partner": "Waiting for partner",
  complete: "Complete",
};

export const PRIMARY_CTA: Record<CampaignStatus, string> = {
  "setting-up": "Continue setup",
  "ready-to-launch": "Launch campaign",
  live: "View performance",
  completed: "View results",
};

export type CampaignBrandColumn = {
  title: string;
  name: string;
  tasks: WorkspaceTask[];
  assets: WorkspaceAsset[];
};

/** Build per-brand columns for tasks/assets (supports 2–3 brand partnerships). */
export function campaignBrandColumns(campaign: Campaign): CampaignBrandColumn[] {
  const ws = campaign.workspace;
  const columns: CampaignBrandColumn[] = [
    {
      title: "Your brand",
      name: campaign.logos[0]?.name ?? "You",
      tasks: ws.yourTasks,
      assets: ws.yourAssets,
    },
    {
      title: "Partner brand",
      name: campaign.logos[1]?.name ?? "Partner",
      tasks: ws.partnerTasks,
      assets: ws.partnerAssets,
    },
  ];

  if (campaign.logos[2]) {
    columns.push({
      title: "Partner brand",
      name: campaign.logos[2].name,
      tasks: ws.partner2Tasks ?? [],
      assets: ws.partner2Assets ?? [],
    });
  }

  return columns;
}
