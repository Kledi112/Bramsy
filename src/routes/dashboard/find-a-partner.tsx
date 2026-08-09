import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  LoaderCircle,
  Sparkles,
  UserPlus,
} from "lucide-react";
import type { DashboardPlaceholderState } from "@/components/dashboard/DashboardHome";
import { downloadOpportunityPdf } from "@/lib/opportunityPdf";
import {
  availableChannels,
  availableScales,
  CAMPAIGN_LEARN_MORE,
  CAMPAIGN_OPTIONS,
  FIT_LABEL,
  type ActivationChannelId,
  type CampaignId,
  type FitLevel,
  type PartnershipScaleId,
} from "@/lib/partnershipMatrices";
import { cn } from "@/lib/utils";

/**
 * Keep in sync with dashboard/index while profile data is still a placeholder.
 * Switch between: "no-business" | "no-partnerships" | "populated"
 */
const FIND_PARTNER_STATE: DashboardPlaceholderState = "populated";

/** Accent surfaces — list panels use white + dividers like DashboardHome */
const well =
  "rounded-2xl bg-[#e0e4ea] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.45),inset_0_1px_2px_rgb(17_24_39_/_0.06)]";
const wellTeal =
  "rounded-2xl bg-[#cfece9] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5),inset_0_1px_2px_rgb(6_163_151_/_0.12)]";
const stripPanel = "divide-y divide-black/10 rounded-lg bg-white px-3";
const fieldSurface =
  "w-full rounded-xl border-0 bg-[#eceff3]/70 px-3.5 text-sm outline-none transition focus:bg-[#eceff3] focus:ring-2 focus:ring-primary/20";

const PROFILE_SIGNALS = [
  "Your products and categories",
  "Your target audience",
  "Brand positioning",
  "Price level",
  "Customer demographics",
  "Geographic markets",
  "Marketing channels",
  "Existing partnership preferences",
] as const;

type MarketScope = "same" | "expand" | "worldwide";

type SearchStep =
  | "hub"
  | "campaign"
  | "scale"
  | "channels"
  | "location"
  | "notes"
  | "review"
  | "searching";

type InviteStep = "form" | "sent";

type PageMode = "search" | "invite";

const MARKET_OPTIONS: {
  id: MarketScope;
  label: string;
  description: string;
}[] = [
  {
    id: "same",
    label: "In my current market",
    description: "Find partners in the same country or market.",
  },
  {
    id: "expand",
    label: "In other markets",
    description:
      "Find partners in specific countries or markets I want to enter.",
  },
  {
    id: "worldwide",
    label: "Worldwide",
    description: "Open my search to relevant partners globally.",
  },
];

/** Shown as chips when search is empty — 15 markets across 5 continents. */
const FEATURED_MARKET_COUNTRIES = [
  // Europe
  "Germany",
  "United Kingdom",
  "France",
  "Netherlands",
  // Asia
  "China",
  "Japan",
  "India",
  "United Arab Emirates",
  // Americas
  "United States",
  "Canada",
  "Brazil",
  // Africa
  "South Africa",
  "Nigeria",
  // Oceania
  "Australia",
  "New Zealand",
] as const;

/** Full searchable catalog (featured + the rest). */
const ALL_MARKET_COUNTRIES = [
  ...FEATURED_MARKET_COUNTRIES,
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Central African Republic",
  "Chad",
  "Chile",
  "Colombia",
  "Comoros",
  "Congo",
  "Costa Rica",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Democratic Republic of the Congo",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Gabon",
  "Gambia",
  "Georgia",
  "Ghana",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hong Kong",
  "Hungary",
  "Iceland",
  "Indonesia",
  "Iran",
  "Iraq",
  "Israel",
  "Ivory Coast",
  "Jamaica",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kosovo",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Nicaragua",
  "Niger",
  "North Korea",
  "North Macedonia",
  "Oman",
  "Pakistan",
  "Palau",
  "Palestine",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Sudan",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe",
] as const;

const FEATURED_MARKET_COUNTRY_SET = new Set<string>(FEATURED_MARKET_COUNTRIES);

type SearchStatus = "submitted" | "under-review" | "ready";

type SavedSearch = {
  id: string;
  title: string;
  campaigns: string[];
  channels: string[];
  market: string;
  brands: string;
  submittedAt: string;
  status: SearchStatus;
  eta?: string;
  resultCount?: number;
};

type SuggestedBrand = {
  id: string;
  label: string;
  category: string;
  match: number;
  audienceFit: number;
  productFit: number;
  businessScaleFit: number;
  digitalPresenceFit: number;
  marketPresence: string;
  audienceProfile: string;
  campaigns: string[];
  scales: string[];
  channels: string[];
  why: string;
};

const PLACEHOLDER_SEARCHES: SavedSearch[] = [
  {
    id: "2146",
    title: "Partner bundle · Worldwide",
    campaigns: ["Partner bundle"],
    channels: ["Email", "Website & online store", "Social media"],
    market: "Worldwide",
    brands: "2 brands",
    submittedAt: "28 Jul 2026",
    status: "ready",
    resultCount: 5,
  },
  {
    id: "2145",
    title: "Partner audience exchange · Benelux",
    campaigns: ["Partner audience exchange"],
    channels: ["Social media", "Paid advertising"],
    market: "In other markets · Netherlands, Belgium",
    brands: "2 brands",
    submittedAt: "2 Aug 2026",
    status: "under-review",
    eta: "Usually 2–4 business days",
  },
  {
    id: "2144",
    title: "Growth ecosystem",
    campaigns: ["Growth ecosystem"],
    channels: ["Email", "Social media", "Packaging, flyers & QR codes"],
    market: "In my current market",
    brands: "5–8 brands",
    submittedAt: "3 Aug 2026",
    status: "submitted",
  },
  {
    id: "2143",
    title: "Partner rewards · DACH",
    campaigns: ["Partner rewards"],
    channels: ["Email", "Loyalty & customer accounts"],
    market: "In other markets · Germany, Austria, Switzerland",
    brands: "2 brands",
    submittedAt: "22 Jul 2026",
    status: "ready",
    resultCount: 4,
  },
  {
    id: "2142",
    title: "Customer reactivation",
    campaigns: ["Customer reactivation"],
    channels: ["Email", "Post-purchase", "Social media"],
    market: "In my current market",
    brands: "3 brands",
    submittedAt: "18 Jul 2026",
    status: "under-review",
    eta: "Usually 2–4 business days",
  },
  {
    id: "2141",
    title: "Partner bundle · Nordics",
    campaigns: ["Partner bundle"],
    channels: ["Website & online store", "Social media"],
    market: "In other markets · Sweden, Norway, Denmark",
    brands: "2 brands",
    submittedAt: "12 Jul 2026",
    status: "submitted",
  },
  {
    id: "2140",
    title: "Partner audience exchange",
    campaigns: ["Partner audience exchange"],
    channels: ["Email", "Paid advertising"],
    market: "Worldwide",
    brands: "3 brands",
    submittedAt: "5 Jul 2026",
    status: "under-review",
    eta: "Usually 2–4 business days",
  },
  {
    id: "2139",
    title: "Growth ecosystem · France",
    campaigns: ["Growth ecosystem"],
    channels: ["Email", "Social media", "Website & online store"],
    market: "In other markets · France",
    brands: "5–8 brands",
    submittedAt: "28 Jun 2026",
    status: "submitted",
  },
  {
    id: "2138",
    title: "Partner rewards",
    campaigns: ["Partner rewards"],
    channels: ["Email", "Packaging, flyers & QR codes"],
    market: "In my current market",
    brands: "2 brands",
    submittedAt: "20 Jun 2026",
    status: "ready",
    resultCount: 3,
  },
  {
    id: "2137",
    title: "Partner bundle · Iberia",
    campaigns: ["Partner bundle"],
    channels: ["Social media", "Paid advertising", "Email"],
    market: "In other markets · Spain, Portugal",
    brands: "2 brands",
    submittedAt: "14 Jun 2026",
    status: "under-review",
    eta: "Usually 2–4 business days",
  },
  {
    id: "2136",
    title: "Growth ecosystem · UK",
    campaigns: ["Growth ecosystem"],
    channels: ["Email", "Loyalty & customer accounts"],
    market: "In other markets · United Kingdom",
    brands: "5–8 brands",
    submittedAt: "8 Jun 2026",
    status: "submitted",
  },
  {
    id: "2135",
    title: "Partner audience exchange · US",
    campaigns: ["Partner audience exchange"],
    channels: ["Social media", "Website & online store"],
    market: "In other markets · United States",
    brands: "2 brands",
    submittedAt: "1 Jun 2026",
    status: "ready",
    resultCount: 6,
  },
  {
    id: "2134",
    title: "Customer reactivation · Italy",
    campaigns: ["Customer reactivation"],
    channels: ["Email", "Post-purchase"],
    market: "In other markets · Italy",
    brands: "3 brands",
    submittedAt: "25 May 2026",
    status: "under-review",
    eta: "Usually 2–4 business days",
  },
  {
    id: "2133",
    title: "Partner rewards · Benelux",
    campaigns: ["Partner rewards"],
    channels: ["Email", "Social media", "Loyalty & customer accounts"],
    market: "In other markets · Netherlands, Belgium",
    brands: "2 brands",
    submittedAt: "18 May 2026",
    status: "submitted",
  },
  {
    id: "2132",
    title: "Partner bundle · APAC",
    campaigns: ["Partner bundle"],
    channels: ["Website & online store", "Paid advertising"],
    market: "In other markets · Japan, Australia, Singapore",
    brands: "3 brands",
    submittedAt: "10 May 2026",
    status: "under-review",
    eta: "Usually 2–4 business days",
  },
];

const SEARCHES_PER_PAGE = 5;

const DEFAULT_WHY =
  "Strong audience alignment, complementary product potential and compatible brand positioning make this a promising partnership opportunity.";

const SEARCH_SUGGESTIONS: Record<string, SuggestedBrand[]> = {
  "2146": [
    {
      id: "jewellery",
      label: "Opportunity A",
      category: "Jewellery",
      match: 95,
      audienceFit: 90,
      productFit: 95,
      businessScaleFit: 85,
      digitalPresenceFit: 75,
      marketPresence: "UK · Germany · France",
      audienceProfile: "Female · 25–45",
      campaigns: ["Partner bundle", "Partner audience exchange"],
      scales: ["2 brands", "3 brands"],
      channels: [
        "Email",
        "Website & online store",
        "Social media",
        "Paid advertising",
      ],
      why: DEFAULT_WHY,
    },
    {
      id: "books-lifestyle",
      label: "Opportunity B",
      category: "Books & lifestyle",
      match: 92,
      audienceFit: 88,
      productFit: 92,
      businessScaleFit: 90,
      digitalPresenceFit: 80,
      marketPresence: "Netherlands · Belgium · UK",
      audienceProfile: "Mixed · 28–50",
      campaigns: ["Partner bundle", "Customer reactivation"],
      scales: ["2 brands"],
      channels: [
        "Email",
        "Website & online store",
        "Post-purchase",
        "Loyalty & customer accounts",
      ],
      why: DEFAULT_WHY,
    },
    {
      id: "skincare",
      label: "Opportunity C",
      category: "Skincare",
      match: 89,
      audienceFit: 91,
      productFit: 86,
      businessScaleFit: 82,
      digitalPresenceFit: 90,
      marketPresence: "France · Spain · Italy",
      audienceProfile: "Female · 22–40",
      campaigns: ["Partner bundle", "Partner rewards"],
      scales: ["2 brands", "3 brands"],
      channels: [
        "Email",
        "Website & online store",
        "Social media",
        "Packaging, flyers & QR codes",
      ],
      why: DEFAULT_WHY,
    },
    {
      id: "wellness",
      label: "Opportunity D",
      category: "Wellness",
      match: 87,
      audienceFit: 85,
      productFit: 88,
      businessScaleFit: 86,
      digitalPresenceFit: 78,
      marketPresence: "Germany · Austria · Switzerland",
      audienceProfile: "Mixed · 30–55",
      campaigns: ["Partner bundle"],
      scales: ["2 brands"],
      channels: ["Email", "Social media", "Paid advertising", "Post-purchase"],
      why: DEFAULT_WHY,
    },
    {
      id: "accessories",
      label: "Opportunity E",
      category: "Accessories",
      match: 84,
      audienceFit: 86,
      productFit: 82,
      businessScaleFit: 85,
      digitalPresenceFit: 72,
      marketPresence: "UK · Ireland · Netherlands",
      audienceProfile: "Female · 20–35",
      campaigns: ["Partner audience exchange", "Partner bundle"],
      scales: ["2 brands", "3 brands", "4 brands"],
      channels: [
        "Email",
        "Website & online store",
        "Social media",
        "Packaging, flyers & QR codes",
      ],
      why: DEFAULT_WHY,
    },
  ],
};

const STATUS_COPY: Record<
  SearchStatus,
  { label: string; className: string }
> = {
  submitted: {
    label: "Submitted",
    className: "bg-muted text-foreground",
  },
  "under-review": {
    label: "In review",
    className: "bg-[#111827]/50 text-white",
  },
  ready: {
    label: "Ready",
    className: "bg-primary text-primary-foreground",
  },
};

function matchPercentClass(value: number) {
  return value > 85 ? "text-primary" : "text-secondary";
}

type PercentSortKey =
  | "match"
  | "audienceFit"
  | "productFit"
  | "businessScaleFit"
  | "digitalPresenceFit";

type SortDirection = "desc" | "asc";

const PERCENT_SORT_COLUMNS: { key: PercentSortKey; label: string }[] = [
  { key: "match", label: "Overall match" },
  { key: "audienceFit", label: "Audience fit" },
  { key: "productFit", label: "Product fit" },
  { key: "businessScaleFit", label: "Business scale fit" },
  { key: "digitalPresenceFit", label: "Digital presence fit" },
];

const DEFAULT_INVITE_MESSAGE =
  "Hi, we'd like to explore a partnership with your brand through Bramsy.";

const MAX_NOTES_LENGTH = 300;

type FindPartnerSearch = {
  id?: string;
  opportunity?: string;
};

export const Route = createFileRoute("/dashboard/find-a-partner")({
  validateSearch: (search: Record<string, unknown>): FindPartnerSearch => {
    const rawId =
      typeof search.id === "string"
        ? search.id
        : typeof search.id === "number"
          ? String(search.id)
          : undefined;
    const rawOpportunity =
      typeof search.opportunity === "string"
        ? search.opportunity
        : typeof search.opportunity === "number"
          ? String(search.opportunity)
          : undefined;
    return {
      id: rawId?.replace(/^["']|["']$/g, ""),
      opportunity: rawOpportunity?.replace(/^["']|["']$/g, ""),
    };
  },
  component: FindAPartnerPage,
});

function FindAPartnerPage() {
  const { id, opportunity } = Route.useSearch();
  const [searches, setSearches] = useState<SavedSearch[]>(PLACEHOLDER_SEARCHES);

  if (FIND_PARTNER_STATE === "no-business") {
    return <FindPartnerProfileGate />;
  }

  if (id) {
    const search = searches.find((item) => item.id === id);
    return (
      <SearchDetailView
        searchId={id}
        opportunityId={opportunity}
        search={search}
        suggestions={SEARCH_SUGGESTIONS[id] ?? []}
      />
    );
  }

  return <FindPartnerFlow searches={searches} setSearches={setSearches} />;
}

function FindPartnerFlow({
  searches,
  setSearches,
}: {
  searches: SavedSearch[];
  setSearches: Dispatch<SetStateAction<SavedSearch[]>>;
}) {
  const navigate = useNavigate({ from: "/dashboard/find-a-partner" });
  const [mode, setMode] = useState<PageMode>("search");
  const [searchStep, setSearchStep] = useState<SearchStep>("hub");
  const [inviteStep, setInviteStep] = useState<InviteStep>("form");

  const [selectedCampaign, setSelectedCampaign] = useState<CampaignId | null>(
    null,
  );
  const [partnershipScale, setPartnershipScale] =
    useState<PartnershipScaleId | null>(null);
  const [selectedChannels, setSelectedChannels] = useState<
    ActivationChannelId[]
  >([]);
  const [marketScope, setMarketScope] = useState<MarketScope | null>(null);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [countryQuery, setCountryQuery] = useState("");
  const [notes, setNotes] = useState("");
  const [campaignLearnMoreOpen, setCampaignLearnMoreOpen] = useState(false);

  const [inviteBrand, setInviteBrand] = useState("");
  const [inviteWebsite, setInviteWebsite] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMessage, setInviteMessage] = useState(
    DEFAULT_INVITE_MESSAGE.slice(0, MAX_NOTES_LENGTH),
  );

  const scaleOptions = selectedCampaign
    ? availableScales(selectedCampaign)
    : [];
  const channelOptions =
    selectedCampaign && partnershipScale
      ? availableChannels(selectedCampaign, partnershipScale)
      : [];
  const countryQueryNormalized = countryQuery.trim().toLowerCase();
  const searchedCountries =
    countryQueryNormalized.length > 0
      ? ALL_MARKET_COUNTRIES.filter((country) =>
          country.toLowerCase().includes(countryQueryNormalized),
        )
      : [];
  const selectedExtraCountries = selectedCountries.filter(
    (country) => !FEATURED_MARKET_COUNTRY_SET.has(country),
  );

  const selectCampaign = (id: CampaignId) => {
    setSelectedCampaign(id);
    const nextScales = availableScales(id);
    const nextScale =
      partnershipScale &&
      nextScales.some((option) => option.id === partnershipScale)
        ? partnershipScale
        : null;
    setPartnershipScale(nextScale);
    if (!nextScale) {
      setSelectedChannels([]);
      return;
    }
    const nextChannels = availableChannels(id, nextScale);
    setSelectedChannels((selected) =>
      selected.filter((channelId) =>
        nextChannels.some((option) => option.id === channelId),
      ),
    );
  };

  const selectScale = (id: PartnershipScaleId) => {
    setPartnershipScale(id);
    if (!selectedCampaign) return;
    const nextChannels = availableChannels(selectedCampaign, id);
    setSelectedChannels((current) =>
      current.filter((channelId) =>
        nextChannels.some((option) => option.id === channelId),
      ),
    );
  };

  const toggleChannel = (id: ActivationChannelId) => {
    setSelectedChannels((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const toggleCountry = (country: string) => {
    setSelectedCountries((current) =>
      current.includes(country)
        ? current.filter((item) => item !== country)
        : [...current, country],
    );
  };

  const campaignLabel =
    CAMPAIGN_OPTIONS.find((option) => option.id === selectedCampaign)?.title ??
    "";
  const channelLabels = channelOptions
    .filter((option) => selectedChannels.includes(option.id))
    .map((option) => option.label);
  const marketLabel =
    MARKET_OPTIONS.find((option) => option.id === marketScope)?.label ?? "";
  const scaleLabel =
    scaleOptions.find((option) => option.id === partnershipScale)?.label ?? "";

  const canContinueCampaign = selectedCampaign !== null;
  const canContinueScale =
    partnershipScale !== null && scaleOptions.length > 0;
  const canContinueChannels = selectedChannels.length > 0;
  const canContinueLocation =
    marketScope !== null &&
    (marketScope !== "expand" || selectedCountries.length > 0);
  const canSendInvite =
    inviteBrand.trim().length > 0 &&
    inviteWebsite.trim().length > 0 &&
    inviteEmail.trim().length > 0;

  const submitSearch = () => {
    const titleBase = campaignLabel || "Partnership search";
    const nextId = String(
      Math.max(2146, ...searches.map((item) => Number(item.id) || 0)) + 1,
    );
    const newSearch: SavedSearch = {
      id: nextId,
      title: titleBase,
      campaigns: campaignLabel ? [campaignLabel] : [],
      channels: channelLabels,
      market:
        marketScope === "expand" && selectedCountries.length > 0
          ? `${marketLabel} · ${selectedCountries.join(", ")}`
          : marketLabel,
      brands: scaleLabel,
      submittedAt: "Just now",
      status: "under-review",
      eta: "Usually 2–4 business days",
    };
    setSearches((current) => [newSearch, ...current]);
    setSearchStep("searching");
  };

  const resetToHub = () => {
    setMode("search");
    setSearchStep("hub");
    setInviteStep("form");
  };

  if (mode === "invite") {
    if (inviteStep === "sent") {
      return (
        <CenteredCard>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check size={28} strokeWidth={2.25} />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
            Invitation sent
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            We&apos;ve invited this brand to join Bramsy.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Once they complete their profile and accept the partnership, you can
            launch your first campaign together for free.
          </p>
          <button
            type="button"
            onClick={resetToHub}
            className="mt-8 w-full rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-[#058a80] sm:w-auto"
          >
            Back to Find a partner
          </button>
        </CenteredCard>
      );
    }

    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 pb-4 md:min-h-0 md:flex-1 md:overflow-y-auto">
        <button
          type="button"
          onClick={resetToHub}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <header>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Invite a brand
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Bring your partner to Bramsy
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Share a brand you would like to collaborate with. We&apos;ll invite
            them to create their profile and connect with your brand.
          </p>
        </header>

        <section className="rounded-lg bg-white p-5 sm:p-6">
          <div className="space-y-4">
            <Field
              label="Brand name"
              value={inviteBrand}
              onChange={setInviteBrand}
              placeholder="e.g. Natural Lab"
            />
            <Field
              label="Website"
              value={inviteWebsite}
              onChange={setInviteWebsite}
              placeholder="https://"
            />
            <Field
              label="Contact email"
              type="email"
              value={inviteEmail}
              onChange={setInviteEmail}
              placeholder="partner@brand.com"
            />
            <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="block text-sm font-medium text-foreground">
                Message{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>
              <span className="text-xs text-muted-foreground">
                {inviteMessage.length}/{MAX_NOTES_LENGTH}
              </span>
            </div>
            <textarea
              value={inviteMessage}
              onChange={(event) =>
                setInviteMessage(event.target.value.slice(0, MAX_NOTES_LENGTH))
              }
              maxLength={MAX_NOTES_LENGTH}
              rows={4}
              className={cn(fieldSurface, "resize-none py-3")}
            />
          </div>
          </div>

          <button
            type="button"
            disabled={!canSendInvite}
            onClick={() => setInviteStep("sent")}
            className="mt-6 w-full rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send invitation
          </button>
        </section>
      </div>
    );
  }

  if (searchStep === "searching") {
    return (
      <CenteredCard>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <LoaderCircle size={28} className="animate-spin" strokeWidth={2} />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
          Your search is in progress
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Bramsy is analyzing compatible brands based on your brand profile,
          audience alignment and partnership potential.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          A Bramsy specialist will review the strongest opportunities before
          sharing recommendations with you. This usually takes 2–4 business days.
        </p>
        <div className="mt-8 rounded-xl bg-[#eceff3]/70 px-4 py-3 text-sm">
          <span className="text-muted-foreground">Status: </span>
          <span className="font-semibold text-primary">In review</span>
        </div>
        <button
          type="button"
          onClick={resetToHub}
          className="mt-8 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          Back to Find a partner
        </button>
      </CenteredCard>
    );
  }

  if (searchStep === "hub") {
    return (
      <div className="flex flex-col gap-4 max-lg:pb-2 lg:min-h-0 lg:flex-1 lg:overflow-hidden">
        <header className="shrink-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl md:text-3xl">
            Find a partner
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Discover complementary brands matched to your profile
          </p>
        </header>

        <div className="grid min-w-0 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-0 lg:overflow-hidden">
          <YourSearchesPanel
            searches={searches}
            onOpenSearch={(searchId) => {
              void navigate({
                to: "/dashboard/find-a-partner",
                search: { id: searchId },
              });
            }}
          />

          <div className="flex min-w-0 flex-col gap-4 lg:min-h-0 lg:overflow-hidden lg:pl-6">
            <section
              className={cn(
                "relative flex min-w-0 flex-col",
                wellTeal,
                "lg:min-h-0 lg:flex-[6] lg:overflow-hidden",
              )}
            >
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(6_163_151_/_0.28),transparent_55%)]"
                aria-hidden
              />
              <div className="relative flex flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827]">
                  New search
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eceff3]/80 text-primary">
                    <Sparkles size={18} strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                      Start a partner search
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Matched to your brand profile
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Tell Bramsy the campaign format, scale and markets you want —
                  we&apos;ll surface complementary brands for review.
                </p>
                <div className="mt-4 pt-0 lg:mt-auto lg:pt-4">
                  <button
                    type="button"
                    onClick={() => setSearchStep("campaign")}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition hover:opacity-90 sm:w-auto"
                  >
                    Start partner search
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </section>

            <section
              className={cn(
                "relative flex min-w-0 flex-col rounded-2xl border border-black/10 bg-white",
                "lg:min-h-0 lg:flex-[4] lg:overflow-hidden",
              )}
            >
              <div className="relative flex flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827]">
                  Know a brand
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eceff3]/80 text-primary">
                    <UserPlus size={18} strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                      Already have a partner?
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      First campaign free when they join
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Invite them to Bramsy and connect once their profile is ready.
                </p>
                <div className="mt-3 pt-0 lg:mt-auto lg:pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("invite");
                      setInviteStep("form");
                    }}
                    className="btn-outline w-full gap-1.5 px-5 py-2.5 text-sm sm:w-auto"
                  >
                    Invite a brand
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 pb-4 md:min-h-0 md:flex-1 md:overflow-y-auto">
      <WizardProgress step={searchStep} />

      {searchStep === "campaign" && (
        <StepFrame
          title="What kind of partnership are you looking for?"
          subtitle="Choose one partnership format."
          headerAction={
            <button
              type="button"
              onClick={() => setCampaignLearnMoreOpen(true)}
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-secondary transition hover:opacity-80"
            >
              Learn more
              <ArrowRight size={14} />
            </button>
          }
          onBack={() => setSearchStep("hub")}
          onNext={() => setSearchStep("scale")}
          nextDisabled={!canContinueCampaign}
        >
          <div className={stripPanel}>
            {CAMPAIGN_OPTIONS.map((option) => (
              <ChoiceRow
                key={option.id}
                selected={selectedCampaign === option.id}
                label={option.title}
                description={option.description}
                onClick={() => selectCampaign(option.id)}
              />
            ))}
          </div>
          <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
            Search for one campaign and expand when the campaign starts
          </p>
        </StepFrame>
      )}

      {campaignLearnMoreOpen && searchStep === "campaign" && (
        <CampaignLearnMorePanel
          onClose={() => setCampaignLearnMoreOpen(false)}
        />
      )}

      {searchStep === "scale" && selectedCampaign && (
        <StepFrame
          title="Choose partnership scale"
          subtitle="Only scales compatible with your campaign are shown."
          onBack={() => setSearchStep("campaign")}
          onNext={() => setSearchStep("channels")}
          nextDisabled={!canContinueScale}
        >
          <div className={stripPanel}>
            {scaleOptions.map((option) => (
              <ChoiceRow
                key={option.id}
                selected={partnershipScale === option.id}
                label={option.label}
                fit={option.fit}
                onClick={() => selectScale(option.id)}
              />
            ))}
          </div>
        </StepFrame>
      )}

      {searchStep === "channels" && selectedCampaign && partnershipScale && (
          <StepFrame
            title="Choose activation channels"
            subtitle="Select one or more channels allowed for this campaign and scale."
            onBack={() => setSearchStep("scale")}
            onNext={() => setSearchStep("location")}
            nextDisabled={!canContinueChannels}
          >
            {channelOptions.length === 0 ? (
              <p className="rounded-2xl bg-[#eceff3]/70 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                No activation channels are available for this combination. Go
                back and adjust campaign or scale.
              </p>
            ) : (
              <div className={stripPanel}>
                {channelOptions.map((option) => (
                  <ChoiceRow
                    key={option.id}
                    selected={selectedChannels.includes(option.id)}
                    label={option.label}
                    fit={option.fit}
                    multi
                    onClick={() => toggleChannel(option.id)}
                  />
                ))}
              </div>
            )}
          </StepFrame>
        )}

      {searchStep === "location" && (
        <StepFrame
          title="Where would you like to grow?"
          subtitle="Choose where Bramsy should look for partners."
          onBack={() => setSearchStep("channels")}
          onNext={() => setSearchStep("notes")}
          nextDisabled={!canContinueLocation}
        >
          <div className={stripPanel}>
            {MARKET_OPTIONS.map((option) => (
              <ChoiceRow
                key={option.id}
                selected={marketScope === option.id}
                label={option.label}
                description={option.description}
                onClick={() => setMarketScope(option.id)}
              />
            ))}
          </div>

          {marketScope === "expand" && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-foreground">
                Which markets are you interested in?
              </h3>
              {selectedCountries.length > 0 && (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Selected: {selectedCountries.join(", ")}
                </p>
              )}

              <div className="mt-3 space-y-2">
                <input
                  type="search"
                  value={countryQuery}
                  onChange={(event) => setCountryQuery(event.target.value)}
                  placeholder="Search for your country…"
                  className={cn(fieldSurface, "py-2.5")}
                />
                {countryQueryNormalized.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Type to find any of the +165 additional markets.
                  </p>
                ) : searchedCountries.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No countries match “{countryQuery.trim()}”.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {searchedCountries.map((country) => {
                      const selected = selectedCountries.includes(country);
                      return (
                        <button
                          key={country}
                          type="button"
                          onClick={() => toggleCountry(country)}
                          className={cn(
                            "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                            selected
                              ? "bg-primary text-primary-foreground"
                              : "bg-[#eceff3]/70 text-foreground hover:bg-[#eceff3]",
                          )}
                        >
                          {country}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {countryQueryNormalized.length === 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {FEATURED_MARKET_COUNTRIES.map((country) => {
                    const selected = selectedCountries.includes(country);
                    return (
                      <button
                        key={country}
                        type="button"
                        onClick={() => toggleCountry(country)}
                        className={cn(
                          "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                          selected
                            ? "bg-primary text-primary-foreground"
                            : "bg-[#eceff3]/70 text-foreground hover:bg-[#eceff3]",
                        )}
                      >
                        {country}
                      </button>
                    );
                  })}
                  {selectedExtraCountries.map((country) => (
                    <button
                      key={country}
                      type="button"
                      onClick={() => toggleCountry(country)}
                      className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition"
                    >
                      {country}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </StepFrame>
      )}

      {searchStep === "notes" && (
        <StepFrame
          title="Additional information"
          subtitle="Optional — tell us anything specific about your partnership idea or requirements."
          onBack={() => setSearchStep("location")}
          onNext={() => setSearchStep("review")}
          nextLabel="Review search"
        >
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                {notes.length}/{MAX_NOTES_LENGTH}
              </span>
            </div>
            <textarea
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value.slice(0, MAX_NOTES_LENGTH))
              }
              maxLength={MAX_NOTES_LENGTH}
              rows={6}
              placeholder="Share goals, constraints, preferred categories, timelines…"
              className={cn(
                fieldSurface,
                "resize-none rounded-2xl border-2 border-border px-4 py-3 focus:border-primary/40",
              )}
            />
          </div>
        </StepFrame>
      )}

      {searchStep === "review" && (
        <StepFrame
          title="Review your search"
          subtitle="Confirm the details before Bramsy starts matching."
          onBack={() => setSearchStep("notes")}
          onNext={submitSearch}
          nextLabel="Find partnership opportunities"
          nextVariant="secondary"
        >
          <div className="space-y-4 rounded-lg bg-white p-5">
            <ReviewBlock
              label="Partnership"
              values={[campaignLabel || "—"]}
            />
            <ReviewBlock label="Partnership scale" values={[scaleLabel || "—"]} />
            <ReviewBlock
              label="Activation channels"
              values={channelLabels.length > 0 ? channelLabels : ["—"]}
            />
            <ReviewBlock
              label="Growth market"
              values={[
                marketLabel || "—",
                ...(marketScope === "expand" && selectedCountries.length > 0
                  ? [`Countries: ${selectedCountries.join(", ")}`]
                  : []),
              ]}
            />
            <ReviewBlock
              label="Additional notes"
              values={[notes.trim() ? notes.trim() : "—"]}
            />
          </div>
        </StepFrame>
      )}
    </div>
  );
}

function YourSearchesPanel({
  searches,
  onOpenSearch,
}: {
  searches: SavedSearch[];
  onOpenSearch: (id: string) => void;
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(searches.length / SEARCHES_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * SEARCHES_PER_PAGE;
  const pageItems = searches.slice(pageStart, pageStart + SEARCHES_PER_PAGE);
  const fillPage = pageItems.length >= SEARCHES_PER_PAGE;

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <aside className="flex min-w-0 flex-col border-black/10 max-lg:border-b max-lg:pb-4 lg:min-h-0 lg:border-r lg:pr-6">
      <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold tracking-tight sm:text-lg">
            Recent searches
          </h2>
          <span className="text-xs font-semibold text-primary">
            {searches.length}
          </span>
        </div>
      </div>

      {searches.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg bg-white px-4 py-8 text-center lg:min-h-0 lg:flex-1">
          <p className="text-sm text-muted-foreground">No searches yet.</p>
          <p className="text-xs text-muted-foreground">
            Start a partner search to see progress here.
          </p>
        </div>
      ) : (
        <>
          <ul
            className={cn(
              "flex flex-col divide-y divide-black/10 rounded-lg bg-white",
              fillPage ? "lg:min-h-0 lg:flex-1 lg:overflow-hidden" : "shrink-0",
            )}
          >
            {pageItems.map((search) => {
              const status = STATUS_COPY[search.status];
              const isReady = search.status === "ready";
              const suggestions = SEARCH_SUGGESTIONS[search.id] ?? [];
              const topFits = suggestions.slice(0, 3);
              const bestMatch = topFits[0]?.match;
              const resultCount =
                search.resultCount ?? (suggestions.length || 5);

              return (
                <li
                  key={search.id}
                  className={cn(
                    "flex flex-col",
                    fillPage && "lg:min-h-0 lg:flex-1",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onOpenSearch(search.id)}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-black/[0.03] sm:items-center sm:gap-3.5 sm:px-[1.4375rem] sm:py-[1.15rem]",
                      fillPage &&
                        "lg:min-h-0 lg:flex-1 lg:items-center lg:overflow-hidden lg:py-[0.71875rem]",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <p className="min-w-0 truncate text-sm font-semibold text-foreground">
                          {search.title}
                        </p>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            status.className,
                          )}
                        >
                          {status.label}
                        </span>
                      </div>

                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {search.market} · {search.brands}
                        {" · "}
                        Submitted {search.submittedAt}
                      </p>

                      {isReady ? (
                        <div className="mt-1 flex min-w-0 flex-col gap-0.5">
                          <p className="text-xs font-semibold text-primary">
                            {resultCount} opportunities
                            {bestMatch != null && (
                              <span className="font-medium text-muted-foreground">
                                {" "}
                                · best {bestMatch}%
                              </span>
                            )}
                          </p>
                          {topFits.length > 0 && (
                            <p className="truncate text-[11px] text-muted-foreground">
                              {topFits
                                .map((fit) => `${fit.category} ${fit.match}%`)
                                .join(" · ")}
                            </p>
                          )}
                          {topFits.length === 0 &&
                            search.campaigns.length > 0 && (
                              <p className="truncate text-[11px] text-muted-foreground">
                                {search.campaigns.join(", ")}
                                {" · "}
                                {search.channels.slice(0, 2).join(" · ")}
                              </p>
                            )}
                        </div>
                      ) : (
                        search.status === "under-review" &&
                        search.eta && (
                          <p className="mt-0.5 text-xs font-medium text-[#111827]">
                            {search.eta}
                          </p>
                        )
                      )}
                    </div>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 self-center text-sm font-semibold",
                        isReady ? "text-primary" : "text-[#111827]",
                      )}
                    >
                      <span className="hidden sm:inline">
                        {isReady ? "View results" : "View status"}
                      </span>
                      <ArrowRight size={14} className="opacity-70" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {totalPages > 1 && (
            <nav
              className="mt-3 flex shrink-0 items-center justify-center gap-4"
              aria-label="Recent searches pages"
            >
              {currentPage > 1 ? (
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-foreground transition hover:opacity-70"
                >
                  <ArrowLeft size={14} />
                  Prev
                </button>
              ) : (
                <span className="w-[3.25rem]" aria-hidden />
              )}

              <div className="flex items-center gap-3">
                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNumber = index + 1;
                  const active = pageNumber === currentPage;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setPage(pageNumber)}
                      aria-label={`Page ${pageNumber}`}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "text-sm font-semibold tabular-nums transition hover:opacity-70",
                        active ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </div>

              {currentPage < totalPages ? (
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-foreground transition hover:opacity-70"
                >
                  Next
                  <ArrowRight size={14} />
                </button>
              ) : (
                <span className="w-[3.5rem]" aria-hidden />
              )}
            </nav>
          )}
        </>
      )}

      <p className="mt-3 shrink-0 text-[11px] leading-relaxed text-muted-foreground">
        A Bramsy specialist reviews each search before sharing opportunities.
      </p>
    </aside>
  );
}

function SearchDetailView({
  searchId,
  opportunityId,
  search,
  suggestions,
}: {
  searchId: string;
  opportunityId?: string;
  search?: SavedSearch;
  suggestions: SuggestedBrand[];
}) {
  const navigate = useNavigate({ from: "/dashboard/find-a-partner" });

  const backToHub = () => {
    void navigate({ to: "/dashboard/find-a-partner", search: {} });
  };

  const backToResults = () => {
    void navigate({
      to: "/dashboard/find-a-partner",
      search: { id: searchId },
    });
  };

  const openOpportunity = (opportunity: string) => {
    void navigate({
      to: "/dashboard/find-a-partner",
      search: { id: searchId, opportunity },
    });
  };

  if (!search) {
    return (
      <CenteredCard>
        <h1 className="text-2xl font-bold tracking-tight">Search not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We couldn&apos;t find search #{searchId}.
        </p>
        <button
          type="button"
          onClick={backToHub}
          className="mt-6 w-full rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground sm:w-auto"
        >
          Back to Find a partner
        </button>
      </CenteredCard>
    );
  }

  const status = STATUS_COPY[search.status];
  const selectedOpportunity = suggestions.find(
    (item) => item.id === opportunityId,
  );

  if (search.status !== "ready") {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 pb-4 md:min-h-0 md:flex-1 md:overflow-y-auto">
        <button
          type="button"
          onClick={backToHub}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Find a partner
        </button>

        <section className="rounded-lg bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-primary">#{search.id}</p>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                status.className,
              )}
            >
              {status.label}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">{search.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {search.market} · {search.brands}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Submitted {search.submittedAt}
          </p>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            A Bramsy specialist is reviewing compatible brands for this search.
            We&apos;ll share the strongest opportunities once they&apos;re
            verified.
          </p>
          {search.eta && (
            <p className="mt-3 text-sm font-medium text-primary">{search.eta}</p>
          )}
        </section>
      </div>
    );
  }

  if (opportunityId && selectedOpportunity) {
    return (
      <OpportunityDetailView
        searchId={searchId}
        opportunity={selectedOpportunity}
        onBack={backToResults}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3 pb-4 md:min-h-0 md:flex-1 md:overflow-y-auto">
      <button
        type="button"
        onClick={backToHub}
        className="inline-flex min-h-11 w-fit shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft size={16} />
        <span className="sm:hidden">Back</span>
        <span className="hidden sm:inline">Back to Find a partner</span>
      </button>

      <header className="shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-primary">#{search.id}</p>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
              status.className,
            )}
          >
            {status.label}
          </span>
        </div>
        <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
          Your partnership opportunities
        </h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Based on your brand profile and latest partnership request, Bramsy
          identified complementary brands that could be a strong fit for
          collaboration.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>
            <span className="font-semibold text-foreground">Campaign:</span>{" "}
            {search.campaigns.join(", ") || "—"}
          </span>
          <span>
            <span className="font-semibold text-foreground">Scale:</span>{" "}
            {search.brands}
          </span>
          <span>
            <span className="font-semibold text-foreground">Channels:</span>{" "}
            {search.channels.join(", ") || "—"}
          </span>
          <span>
            <span className="font-semibold text-foreground">Market:</span>{" "}
            {search.market}
          </span>
        </div>
      </header>

      <OpportunityResultsTable
        suggestions={suggestions}
        onOpen={openOpportunity}
      />
    </div>
  );
}

function OpportunityResultsTable({
  suggestions,
  onOpen,
}: {
  suggestions: SuggestedBrand[];
  onOpen: (id: string) => void;
}) {
  const [sortKey, setSortKey] = useState<PercentSortKey>("match");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

  const sorted = [...suggestions].sort((a, b) => {
    const diff = a[sortKey] - b[sortKey];
    return sortDir === "desc" ? -diff : diff;
  });

  const toggleSort = (key: PercentSortKey) => {
    if (sortKey === key) {
      setSortDir((current) => (current === "desc" ? "asc" : "desc"));
      return;
    }
    setSortKey(key);
    setSortDir("desc");
  };

  return (
    <>
      <div className="mb-3 flex flex-col gap-2 lg:hidden">
        <p className="text-xs text-muted-foreground">
          {sorted.length} opportunities
        </p>
        <div className="flex items-center gap-2">
          <p className="shrink-0 text-xs font-semibold text-foreground">
            Order by:
          </p>
          <div className="relative min-w-0 flex-1">
            <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-0.5">
              {PERCENT_SORT_COLUMNS.map((column) => {
                const active = sortKey === column.key;
                const shortLabel =
                  column.key === "match"
                    ? "Match"
                    : column.key === "audienceFit"
                      ? "Audience"
                      : column.key === "productFit"
                        ? "Product"
                        : column.key === "businessScaleFit"
                          ? "Scale"
                          : "Presence";
                return (
                  <button
                    key={column.key}
                    type="button"
                    onClick={() => toggleSort(column.key)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border border-black/10 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {shortLabel}
                    {active ? (
                      sortDir === "desc" ? (
                        <ArrowDown size={12} strokeWidth={2.5} />
                      ) : (
                        <ArrowUp size={12} strokeWidth={2.5} />
                      )
                    ) : null}
                  </button>
                );
              })}
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#eceff3] to-transparent"
              aria-hidden
            />
          </div>
        </div>
      </div>

      <ul className="flex flex-col gap-3 lg:hidden">
        {sorted.map((brand) => (
          <li key={brand.id}>
            <button
              type="button"
              onClick={() => onOpen(brand.id)}
              className="flex w-full flex-col gap-3 rounded-lg bg-white px-4 py-3.5 text-left transition-colors hover:bg-white/80"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold tracking-tight text-foreground">
                    {brand.category}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {brand.campaigns.join(" · ")}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={cn(
                      "text-lg font-bold tabular-nums",
                      matchPercentClass(brand.match),
                    )}
                  >
                    {brand.match}%
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Match
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["Audience", brand.audienceFit],
                    ["Product", brand.productFit],
                    ["Scale", brand.businessScaleFit],
                    ["Presence", brand.digitalPresenceFit],
                  ] as const
                ).map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg bg-[#eceff3]/70 px-2.5 py-2"
                  >
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                    <p
                      className={cn(
                        "mt-0.5 text-sm font-bold tabular-nums",
                        matchPercentClass(value),
                      )}
                    >
                      {value}%
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 border-t border-black/5 pt-2.5">
                <p className="line-clamp-2 text-xs leading-snug text-muted-foreground">
                  {brand.channels.join(" · ")}
                </p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  View
                  <ArrowRight size={14} className="opacity-70" />
                </span>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <div className="hidden w-full overflow-x-auto rounded-lg bg-white lg:block">
        <table className="w-full min-w-[1080px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-[0.675rem] font-semibold tracking-[0.06em] text-muted-foreground sm:text-[0.7875rem]">
              <th className="px-3 py-3 font-semibold normal-case tracking-normal sm:px-4">
                Category
              </th>
              {PERCENT_SORT_COLUMNS.map((column) => {
                const active = sortKey === column.key;
                return (
                  <th
                    key={column.key}
                    className="px-3 py-3 text-right uppercase sm:px-4"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className={cn(
                        "inline-flex items-center justify-end gap-1 transition-colors hover:text-foreground",
                        active && "text-foreground",
                      )}
                      aria-sort={
                        active
                          ? sortDir === "desc"
                            ? "descending"
                            : "ascending"
                          : "none"
                      }
                    >
                      {column.label}
                      {active ? (
                        sortDir === "desc" ? (
                          <ArrowDown size={15} strokeWidth={2.5} />
                        ) : (
                          <ArrowUp size={15} strokeWidth={2.5} />
                        )
                      ) : (
                        <ArrowDown
                          size={15}
                          strokeWidth={2}
                          className="opacity-30"
                        />
                      )}
                    </button>
                  </th>
                );
              })}
              <th className="px-3 py-3 font-semibold normal-case tracking-normal sm:px-4">
                Campaigns
              </th>
              <th className="px-3 py-3 font-semibold normal-case tracking-normal sm:px-4">
                Partnership scale
              </th>
              <th className="px-3 py-3 font-semibold normal-case tracking-normal sm:px-4">
                Activation channels
              </th>
              <th className="w-[6.5rem] px-3 py-3 sm:px-4">
                <span className="sr-only">View opportunity</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((brand) => (
              <tr
                key={brand.id}
                className="group cursor-pointer border-b border-black/10 last:border-b-0 transition-colors hover:bg-[#eceff3]/55"
                onClick={() => onOpen(brand.id)}
              >
                <td className="px-3 py-3 text-[0.83125rem] font-semibold text-foreground sm:px-4">
                  {brand.category}
                </td>
                <td className="px-3 py-3 sm:px-4">
                  <div className="ml-auto flex w-[7.5rem] items-center justify-end gap-2">
                    <span
                      className={cn(
                        "shrink-0 font-semibold tabular-nums",
                        matchPercentClass(brand.match),
                      )}
                    >
                      {brand.match}%
                    </span>
                    <div className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-black/10">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          brand.match > 85 ? "bg-primary" : "bg-secondary",
                        )}
                        style={{ width: `${brand.match}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td
                  className={cn(
                    "px-3 py-3 text-right tabular-nums sm:px-4",
                    matchPercentClass(brand.audienceFit),
                  )}
                >
                  {brand.audienceFit}%
                </td>
                <td
                  className={cn(
                    "px-3 py-3 text-right tabular-nums sm:px-4",
                    matchPercentClass(brand.productFit),
                  )}
                >
                  {brand.productFit}%
                </td>
                <td
                  className={cn(
                    "px-3 py-3 text-right tabular-nums sm:px-4",
                    matchPercentClass(brand.businessScaleFit),
                  )}
                >
                  {brand.businessScaleFit}%
                </td>
                <td
                  className={cn(
                    "px-3 py-3 text-right tabular-nums sm:px-4",
                    matchPercentClass(brand.digitalPresenceFit),
                  )}
                >
                  {brand.digitalPresenceFit}%
                </td>
                <td className="max-w-[200px] px-3 py-3 text-xs leading-snug text-muted-foreground sm:px-4">
                  {brand.campaigns.join(" · ")}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground sm:px-4">
                  {brand.scales.join(" · ")}
                </td>
                <td className="max-w-[220px] px-3 py-3 text-xs leading-snug text-muted-foreground sm:px-4">
                  {brand.channels.join(" · ")}
                </td>
                <td className="px-3 py-3 text-right sm:px-4">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpen(brand.id);
                    }}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition hover:underline"
                  >
                    View
                    <ArrowRight size={14} className="opacity-70" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function OpportunityDetailView({
  searchId,
  opportunity,
  onBack,
}: {
  searchId: string;
  opportunity: SuggestedBrand;
  onBack: () => void;
}) {
  const breakdown = [
    { label: "Audience fit", value: opportunity.audienceFit },
    { label: "Product fit", value: opportunity.productFit },
    { label: "Business scale fit", value: opportunity.businessScaleFit },
    { label: "Digital presence fit", value: opportunity.digitalPresenceFit },
  ];

  return (
    <div className="font-sans relative mx-auto flex w-full max-w-4xl gap-6 pb-6">
      <div className={cn("min-w-0 flex-1 overflow-hidden text-center", well)}>
        <div className="relative overflow-hidden px-4 pb-5 pt-4 sm:px-8 sm:pb-8 sm:pt-6">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgb(6_163_151_/_0.18),transparent_70%)]"
            aria-hidden
          />

          <div className="relative mb-5 flex items-center justify-between gap-3 sm:justify-center sm:gap-x-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft size={16} />
              <span className="sm:hidden">Back</span>
              <span className="hidden sm:inline">Back to opportunities</span>
            </button>
            <span
              className="hidden h-4 w-0.5 bg-foreground/35 sm:block"
              aria-hidden
            />
            <button
              type="button"
              className="hidden items-center gap-1.5 text-sm font-medium text-secondary transition hover:opacity-80 sm:inline-flex"
            >
              Request introduction
              <ArrowRight size={16} />
            </button>
          </div>

          <section className="relative border-b border-black/10 pb-5">
            <p className="text-sm font-semibold text-primary">BRAMSY</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Partnership opportunity
            </h1>
            <p className="mt-1 text-base font-medium text-foreground">
              A potential match for your brand
            </p>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Bramsy identified this opportunity based on your brand profile,
              latest partnership request and compatibility signals.
            </p>
          </section>

          <section className="relative grid gap-3 border-b border-black/10 py-5 sm:grid-cols-2">
            <div className="rounded-xl bg-[#eceff3]/55 px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Category
              </h2>
              <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
                {opportunity.category}
              </p>
            </div>
            <div className="rounded-xl bg-[#eceff3]/55 px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Overall match
              </h2>
              <p
                className={cn(
                  "mt-1 text-3xl font-bold tracking-tight",
                  matchPercentClass(opportunity.match),
                )}
              >
                {opportunity.match}%
              </p>
            </div>
          </section>

          <section className="relative border-b border-black/10 py-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Match breakdown
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {breakdown.map((item) => (
                <li
                  key={item.label}
                  className="rounded-xl bg-[#eceff3]/55 px-3 py-3"
                >
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-2xl font-bold tabular-nums",
                      matchPercentClass(item.value),
                    )}
                  >
                    {item.value}%
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="relative grid gap-3 border-b border-black/10 py-5 sm:grid-cols-2">
            <div className="rounded-xl bg-[#eceff3]/55 px-4 py-3 text-left sm:text-center">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Market presence
              </h2>
              <p className="mt-1 text-base text-foreground">
                {opportunity.marketPresence}
              </p>
            </div>
            <div className="rounded-xl bg-[#eceff3]/55 px-4 py-3 text-left sm:text-center">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Audience profile
              </h2>
              <p className="mt-1 text-base text-foreground">
                {opportunity.audienceProfile}
              </p>
            </div>
          </section>

          <section className="relative border-b border-black/10 py-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Campaigns they are open to
            </h2>
            <ul className="mx-auto mt-3 flex max-w-xl flex-col items-center gap-1.5">
              {opportunity.campaigns.map((campaign) => (
                <li
                  key={campaign}
                  className="flex items-center gap-2 text-sm text-foreground"
                >
                  <Check size={14} className="shrink-0 text-primary" />
                  {campaign}
                </li>
              ))}
            </ul>
          </section>

          <section className="relative border-b border-black/10 py-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Partnership scale
            </h2>
            <ul className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1.5">
              {opportunity.scales.map((scale) => (
                <li
                  key={scale}
                  className="flex items-center gap-2 text-sm text-foreground"
                >
                  <Check size={14} className="shrink-0 text-primary" />
                  {scale}
                </li>
              ))}
            </ul>
          </section>

          <section className="relative border-b border-black/10 py-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Activation channels
            </h2>
            <ul className="mx-auto mt-3 flex max-w-xl flex-col items-center gap-1.5">
              {opportunity.channels.map((channel) => (
                <li
                  key={channel}
                  className="flex items-center gap-2 text-sm text-foreground"
                >
                  <Check size={14} className="shrink-0 text-primary" />
                  {channel}
                </li>
              ))}
            </ul>
          </section>

          <section className="relative border-b border-black/10 py-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Why this opportunity was identified
            </h2>
            <p className="mx-auto mt-2 max-w-2xl rounded-xl bg-[#eceff3]/55 px-4 py-3 text-sm leading-relaxed text-foreground">
              {opportunity.why}
            </p>
          </section>

          <section className="relative pt-5">
            <h2 className="text-xl font-bold tracking-tight">
              Interested in exploring this partnership?
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-sm text-muted-foreground">
              Request an introduction and Bramsy will connect both brands.
            </p>
            <div className="mt-4 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
              <button
                type="button"
                className="w-full rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground transition hover:opacity-90 sm:w-auto"
              >
                Request introduction
              </button>
              <button
                type="button"
                onClick={() => {
                  void downloadOpportunityPdf({
                    searchId,
                    category: opportunity.category,
                    match: opportunity.match,
                    audienceFit: opportunity.audienceFit,
                    productFit: opportunity.productFit,
                    businessScaleFit: opportunity.businessScaleFit,
                    digitalPresenceFit: opportunity.digitalPresenceFit,
                    marketPresence: opportunity.marketPresence,
                    audienceProfile: opportunity.audienceProfile,
                    campaigns: opportunity.campaigns,
                    scales: opportunity.scales,
                    channels: opportunity.channels,
                    why: opportunity.why,
                  });
                }}
                className="w-full rounded-full bg-[#eceff3]/70 px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-[#eceff3] sm:w-auto"
              >
                Download as PDF
              </button>
            </div>
          </section>
        </div>
      </div>

      <ScrollProgressRail />
    </div>
  );
}

function ScrollProgressRail() {
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let node = el?.parentElement ?? null;
      while (node) {
        const { overflowY } = getComputedStyle(node);
        if (overflowY === "auto" || overflowY === "scroll") return node;
        node = node.parentElement;
      }
      return null;
    };

    const scrollParent = findScrollParent(railRef.current);
    if (!scrollParent) return;

    const update = () => {
      const max = scrollParent.scrollHeight - scrollParent.clientHeight;
      setVisible(max > 8);
      setProgress(max <= 0 ? 0 : Math.min(1, scrollParent.scrollTop / max));
    };

    update();
    scrollParent.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(scrollParent);

    return () => {
      scrollParent.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={railRef}
      className={cn(
        "sticky top-[5vh] -mr-1 hidden h-[90vh] w-1.5 shrink-0 self-start sm:block sm:-mr-3 lg:-mr-5",
        !visible && "opacity-0",
      )}
      aria-hidden={!visible}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full bg-secondary/20">
        <div
          className="absolute inset-x-0 top-0 rounded-full bg-secondary transition-[height] duration-150 ease-out"
          style={{ height: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}

function WizardProgress({ step }: { step: SearchStep }) {
  const steps: SearchStep[] = [
    "campaign",
    "scale",
    "channels",
    "location",
    "notes",
    "review",
  ];
  const index = steps.indexOf(step);
  if (index < 0) return null;

  return (
    <div className="flex items-center gap-2">
      {steps.map((item, itemIndex) => (
        <div
          key={item}
          className={cn(
            "h-1.5 flex-1 rounded-full",
            itemIndex <= index ? "bg-primary" : "bg-muted",
          )}
        />
      ))}
    </div>
  );
}

function StepFrame({
  title,
  subtitle,
  headerAction,
  children,
  onBack,
  onNext,
  nextDisabled,
  nextLabel = "Continue",
  nextVariant = "primary",
}: {
  title: string;
  subtitle: string;
  headerAction?: ReactNode;
  children: ReactNode;
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
  nextVariant?: "primary" | "secondary";
}) {
  return (
    <section className="flex flex-col md:flex-1">
      <header className="mb-5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">
            {title}
          </h1>
          {headerAction ? (
            <div className="hidden shrink-0 pt-1 sm:block">{headerAction}</div>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        {headerAction ? (
          <div className="mt-2 sm:hidden">{headerAction}</div>
        ) : null}
      </header>

      <div className="md:flex-1">{children}</div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground sm:min-h-0 sm:justify-start sm:py-0"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <button
          type="button"
          disabled={nextDisabled}
          onClick={onNext}
          className={cn(
            "inline-flex w-full items-center justify-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto",
            nextVariant === "secondary"
              ? "bg-secondary text-secondary-foreground hover:opacity-90"
              : "bg-primary text-primary-foreground hover:bg-[#058a80]",
          )}
        >
          {nextLabel}
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}

function CampaignLearnMorePanel({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center sm:pb-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-learn-more-title"
      onClick={onClose}
    >
      <div
        className={cn(
          "flex max-h-[min(80vh,720px)] w-full max-w-2xl flex-col overflow-hidden sm:max-h-[min(88vh,720px)]",
          well,
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-black/10 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
              Education
            </p>
            <h2
              id="campaign-learn-more-title"
              className="mt-1 text-xl font-bold tracking-tight sm:text-2xl"
            >
              Learn more about partnership campaigns
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-black/5 hover:text-foreground"
          >
            Close
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {CAMPAIGN_LEARN_MORE.map((campaign) => (
            <article
              key={campaign.id}
              className="rounded-2xl bg-[#eceff3]/55 px-4 py-4 sm:px-5"
            >
              <h3 className="text-base font-bold tracking-tight text-foreground">
                {campaign.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {campaign.description}
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Helps you achieve
              </p>
              <ul className="mt-2 space-y-1.5">
                {campaign.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2 text-sm text-foreground"
                  >
                    <Check
                      size={14}
                      className="mt-0.5 shrink-0 text-primary"
                    />
                    {outcome}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChoiceRow({
  selected,
  label,
  description,
  fit,
  multi = false,
  onClick,
}: {
  selected: boolean;
  label: string;
  description?: string;
  fit?: Exclude<FitLevel, "not-offered">;
  multi?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-start justify-between gap-3 py-3.5 text-left transition-colors",
        selected ? "bg-primary/[0.06]" : "hover:bg-[#eceff3]/55",
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{label}</span>
          {fit && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                fit === "suggested"
                  ? "bg-primary/15 text-primary"
                  : "bg-amber-500/15 text-amber-700",
              )}
            >
              {FIT_LABEL[fit]}
            </span>
          )}
        </div>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border",
          multi ? "rounded-md" : "rounded-full",
          selected
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border",
        )}
      >
        {selected && <Check size={12} strokeWidth={3} />}
      </span>
    </button>
  );
}

function ReviewBlock({
  label,
  values,
}: {
  label: string;
  values: string[];
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <ul className="mt-2 space-y-1.5">
        {values.map((value) => (
          <li key={value} className="flex items-start gap-2 text-sm text-foreground">
            <Check size={14} className="mt-0.5 shrink-0 text-primary" />
            {value}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(fieldSurface, "py-2.5")}
      />
    </div>
  );
}

function CenteredCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8">
      <div className={cn("w-full max-w-xl p-6 text-center sm:p-8", well)}>
        {children}
      </div>
    </div>
  );
}

function FindPartnerProfileGate() {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl text-center">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Find a partner
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Before we can find the right partnership opportunities, we need to
          understand your brand, products and audience.
        </p>

        <button
          type="button"
          className="mt-6 w-full rounded-full bg-secondary px-8 py-3 text-sm font-semibold text-secondary-foreground transition hover:opacity-90 sm:w-auto"
        >
          Complete business profile
        </button>

        <div className={cn("mt-10 px-6 py-6 text-left sm:px-8", well)}>
          <h2 className="text-base font-bold tracking-tight text-foreground">
            Why this matters
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            To recommend the right partners, Bramsy analyzes:
          </p>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {PROFILE_SIGNALS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 rounded-xl bg-[#eceff3]/55 px-3 py-2 text-sm text-foreground"
              >
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                  aria-hidden
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
