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
  ChevronRight,
  LoaderCircle,
  Sparkles,
  Users,
} from "lucide-react";
import type { DashboardPlaceholderState } from "@/components/dashboard/DashboardHome";
import { downloadOpportunityPdf } from "@/lib/opportunityPdf";
import { cn } from "@/lib/utils";

/**
 * Keep in sync with dashboard/index while profile data is still a placeholder.
 * Switch between: "no-business" | "no-partnerships" | "populated"
 */
const FIND_PARTNER_STATE: DashboardPlaceholderState = "populated";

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

type PartnershipTypeId =
  | "partner-bundle"
  | "post-purchase"
  | "email"
  | "social"
  | "website"
  | "flyer-qr"
  | "reactivation";

type MarketScope = "same" | "expand" | "worldwide";
type BrandCount = "one" | "two" | "three-plus";

type SearchStep =
  | "hub"
  | "types"
  | "scope"
  | "brands"
  | "notes"
  | "review"
  | "searching";

type InviteStep = "form" | "sent";

type PageMode = "search" | "invite";

const PARTNERSHIP_TYPES: {
  id: PartnershipTypeId;
  title: string;
  description: string;
}[] = [
  {
    id: "partner-bundle",
    title: "Partner bundle",
    description:
      "Create a combined product offer with a complementary brand.",
  },
  {
    id: "post-purchase",
    title: "Post purchase recommendation",
    description:
      "Recommend a complementary product after purchase and create additional value for customers.",
  },
  {
    id: "email",
    title: "Email collaboration",
    description:
      "Collaborate through partner emails, newsletters or exclusive partner offers.",
  },
  {
    id: "social",
    title: "Social media cross campaign",
    description:
      "Create a coordinated campaign where brands promote each other to their audiences.",
  },
  {
    id: "website",
    title: "Website promotion",
    description:
      "Promote complementary products through website placements or dedicated sections.",
  },
  {
    id: "flyer-qr",
    title: "Flyer / QR partnership",
    description:
      "Connect offline and online audiences through QR codes, inserts or physical promotions.",
  },
  {
    id: "reactivation",
    title: "Customer reactivation",
    description:
      "Reconnect with inactive customers through relevant partner opportunities.",
  },
];

const MARKET_OPTIONS: { id: MarketScope; label: string }[] = [
  { id: "same", label: "Same market" },
  { id: "expand", label: "Expand to new markets" },
  { id: "worldwide", label: "Worldwide opportunities" },
];

const BRAND_COUNT_OPTIONS: { id: BrandCount; label: string }[] = [
  { id: "one", label: "One partner brand" },
  { id: "two", label: "Two partner brands" },
  { id: "three-plus", label: "Three or more brands" },
];

const MARKET_COUNTRIES = [
  "Netherlands",
  "Belgium",
  "Germany",
  "France",
  "United Kingdom",
  "Spain",
  "Italy",
  "United States",
] as const;

type SearchStatus = "submitted" | "under-review" | "ready";

type SavedSearch = {
  id: string;
  title: string;
  types: string[];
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
  partnershipTypes: string[];
  openToLabel: string;
  openToPartners: number[];
  why: string;
};

const PLACEHOLDER_SEARCHES: SavedSearch[] = [
  {
    id: "2146",
    title: "Partner bundle · Worldwide",
    types: ["Partner bundle", "Customer reactivation"],
    market: "Worldwide opportunities",
    brands: "Two partner brands",
    submittedAt: "28 Jul 2026",
    status: "ready",
    resultCount: 5,
  },
  {
    id: "2145",
    title: "Social cross campaign · Benelux",
    types: ["Social media cross campaign"],
    market: "Expand to new markets",
    brands: "One partner brand",
    submittedAt: "2 Aug 2026",
    status: "under-review",
    eta: "Usually 2–4 business days",
  },
  {
    id: "2144",
    title: "Email collaboration",
    types: ["Email collaboration"],
    market: "Same market",
    brands: "Three or more brands",
    submittedAt: "3 Aug 2026",
    status: "submitted",
  },
];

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
      partnershipTypes: [
        "Partner bundle",
        "Email collaboration",
        "Social media cross campaign",
        "Website promotion",
      ],
      openToLabel: "1–3 partners",
      openToPartners: [1, 2, 3],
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
      partnershipTypes: [
        "Email collaboration",
        "Website promotion",
        "Customer reactivation",
      ],
      openToLabel: "1 partner",
      openToPartners: [1],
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
      partnershipTypes: [
        "Partner bundle",
        "Social media cross campaign",
        "Website promotion",
      ],
      openToLabel: "2 partners",
      openToPartners: [2],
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
      partnershipTypes: ["Partner bundle", "Email collaboration"],
      openToLabel: "1–2 partners",
      openToPartners: [1, 2],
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
      partnershipTypes: [
        "Social media cross campaign",
        "Website promotion",
        "Customer reactivation",
      ],
      openToLabel: "1–3 partners",
      openToPartners: [1, 2, 3],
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
    label: "Under review",
    className: "bg-primary/10 text-primary",
  },
  ready: {
    label: "Ready",
    className: "bg-secondary/15 text-secondary",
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
    const rawId = typeof search.id === "string" ? search.id : undefined;
    return {
      id: rawId?.replace(/^["']|["']$/g, ""),
      opportunity:
        typeof search.opportunity === "string" ? search.opportunity : undefined,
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

  const [selectedTypes, setSelectedTypes] = useState<PartnershipTypeId[]>([
    "partner-bundle",
    "reactivation",
  ]);
  const [marketScope, setMarketScope] = useState<MarketScope>("worldwide");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [brandCount, setBrandCount] = useState<BrandCount>("two");
  const [notes, setNotes] = useState("");

  const [inviteBrand, setInviteBrand] = useState("");
  const [inviteWebsite, setInviteWebsite] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMessage, setInviteMessage] = useState(
    DEFAULT_INVITE_MESSAGE.slice(0, MAX_NOTES_LENGTH),
  );

  const toggleType = (id: PartnershipTypeId) => {
    setSelectedTypes((current) =>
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

  const typeLabels = PARTNERSHIP_TYPES.filter((type) =>
    selectedTypes.includes(type.id),
  ).map((type) => type.title);

  const marketLabel =
    MARKET_OPTIONS.find((option) => option.id === marketScope)?.label ?? "";
  const brandCountLabel =
    BRAND_COUNT_OPTIONS.find((option) => option.id === brandCount)?.label ?? "";

  const canContinueTypes = selectedTypes.length > 0;
  const canContinueScope =
    marketScope !== "expand" || selectedCountries.length > 0;
  const canSendInvite =
    inviteBrand.trim().length > 0 &&
    inviteWebsite.trim().length > 0 &&
    inviteEmail.trim().length > 0;

  const submitSearch = () => {
    const titleBase = typeLabels[0] ?? "Partnership search";
    const nextId = String(
      Math.max(2146, ...searches.map((item) => Number(item.id) || 0)) + 1,
    );
    const newSearch: SavedSearch = {
      id: nextId,
      title: `${titleBase}${typeLabels.length > 1 ? ` +${typeLabels.length - 1}` : ""}`,
      types: typeLabels,
      market:
        marketScope === "expand" && selectedCountries.length > 0
          ? `${marketLabel} · ${selectedCountries.join(", ")}`
          : marketLabel,
      brands: brandCountLabel,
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
            className="mt-8 rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-[#058a80]"
          >
            Back to Find a partner
          </button>
        </CenteredCard>
      );
    }

    return (
      <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col gap-5 overflow-y-auto pb-4">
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

        <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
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
              className="w-full resize-none rounded-xl border border-border bg-background px-3.5 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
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
        <div className="mt-8 rounded-2xl border border-border bg-background px-4 py-3 text-sm">
          <span className="text-muted-foreground">Status: </span>
          <span className="font-semibold text-primary">Under review</span>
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
      <div className="grid min-h-0 flex-1 gap-4 overflow-hidden lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-h-0 flex-col justify-center gap-5 overflow-y-auto py-2">
          <section className="rounded-2xl border border-border bg-card p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles size={22} strokeWidth={1.75} />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              Find a partner
            </h1>
            <p className="mt-2 text-base font-medium text-foreground">
              Discover your next brand partnership
            </p>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Bramsy uses your brand profile, audience and positioning to
              identify complementary brands and create partnership opportunities
              that fit your business.
            </p>
            <button
              type="button"
              onClick={() => setSearchStep("types")}
              className="mt-7 rounded-full bg-secondary px-8 py-3 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
            >
              Start partner search
            </button>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-primary">
                  <Users size={18} strokeWidth={1.75} />
                  <h2 className="text-lg font-bold tracking-tight text-foreground">
                    Already have a partner in mind?
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Not every great partnership starts with a search.
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  If you already know a brand you would like to collaborate
                  with, invite them to join Bramsy. Once they create their
                  profile and join the partnership, your first campaign is free.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode("invite");
                  setInviteStep("form");
                }}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-primary/8 sm:self-center"
              >
                Invite a brand to Bramsy
                <ArrowRight size={15} />
              </button>
            </div>
          </section>
        </div>

        <YourSearchesPanel
          searches={searches}
          onOpenSearch={(searchId) => {
            void navigate({
              to: "/dashboard/find-a-partner",
              search: { id: searchId },
            });
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-5 overflow-y-auto pb-4">
      <WizardProgress step={searchStep} />

      {searchStep === "types" && (
        <StepFrame
          title="What type of partnership would you like to create?"
          subtitle="Select one or more collaboration types."
          onBack={() => setSearchStep("hub")}
          onNext={() => setSearchStep("scope")}
          nextDisabled={!canContinueTypes}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {PARTNERSHIP_TYPES.map((type) => {
              const selected = selectedTypes.includes(type.id);
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => toggleType(type.id)}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition",
                    selected
                      ? "border-primary bg-primary/8 shadow-[var(--shadow-card)]"
                      : "border-border bg-card hover:border-primary/40",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground">
                        {type.title}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {type.description}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border",
                      )}
                    >
                      {selected && <Check size={12} strokeWidth={3} />}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </StepFrame>
      )}

      {searchStep === "scope" && (
        <StepFrame
          title="Partnership scope"
          subtitle="Where would you like to find partners?"
          onBack={() => setSearchStep("types")}
          onNext={() => setSearchStep("brands")}
          nextDisabled={!canContinueScope}
        >
          <div className="space-y-3">
            {MARKET_OPTIONS.map((option) => (
              <ChoiceRow
                key={option.id}
                selected={marketScope === option.id}
                label={option.label}
                onClick={() => setMarketScope(option.id)}
              />
            ))}
          </div>

          {marketScope === "expand" && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-foreground">
                Which markets are you interested in?
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {MARKET_COUNTRIES.map((country) => {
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
                          : "bg-muted text-foreground hover:bg-primary/10",
                      )}
                    >
                      {country}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </StepFrame>
      )}

      {searchStep === "brands" && (
        <StepFrame
          title="How many brands would you like to involve?"
          subtitle="Choose the size of this partnership."
          onBack={() => setSearchStep("scope")}
          onNext={() => setSearchStep("notes")}
        >
          <div className="space-y-3">
            {BRAND_COUNT_OPTIONS.map((option) => (
              <ChoiceRow
                key={option.id}
                selected={brandCount === option.id}
                label={option.label}
                onClick={() => setBrandCount(option.id)}
              />
            ))}
          </div>
        </StepFrame>
      )}

      {searchStep === "notes" && (
        <StepFrame
          title="Additional information"
          subtitle="Optional — tell us anything specific about your partnership idea or requirements."
          onBack={() => setSearchStep("brands")}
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
              className="w-full resize-none rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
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
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <ReviewBlock
              label="Partnership types"
              values={typeLabels.length > 0 ? typeLabels : ["—"]}
            />
            <ReviewBlock
              label="Market"
              values={[
                marketLabel,
                ...(marketScope === "expand" && selectedCountries.length > 0
                  ? [`Countries: ${selectedCountries.join(", ")}`]
                  : []),
              ]}
            />
            <ReviewBlock label="Brands involved" values={[brandCountLabel]} />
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
  return (
    <aside className="flex min-h-0 flex-col rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3.5">
        <h2 className="text-base font-bold tracking-tight">Your searches</h2>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
          {searches.length}
        </span>
      </div>

      {searches.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-8 text-center">
          <p className="text-sm text-muted-foreground">No searches yet.</p>
          <p className="text-xs text-muted-foreground">
            Start a partner search to see progress here.
          </p>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
          {searches.map((search) => {
            const status = STATUS_COPY[search.status];
            return (
              <li key={search.id}>
                <button
                  type="button"
                  onClick={() => onOpenSearch(search.id)}
                  className="w-full rounded-xl border border-border bg-background p-3 text-left transition hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-primary">
                        #{search.id}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                        {search.title}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        status.className,
                      )}
                    >
                      {status.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {search.market} · {search.brands}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Submitted {search.submittedAt}
                  </p>
                  {search.status === "under-review" && search.eta && (
                    <p className="mt-2 text-xs font-medium text-primary">
                      {search.eta}
                    </p>
                  )}
                  {search.status === "ready" && (
                    <p className="mt-2 text-xs font-semibold text-secondary">
                      View {search.resultCount ?? 5} results
                    </p>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="border-t border-border px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">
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
          className="mt-6 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground"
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
      <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col gap-5 overflow-y-auto pb-4">
        <button
          type="button"
          onClick={backToHub}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Find a partner
        </button>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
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
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-4">
      <button
        type="button"
        onClick={backToHub}
        className="inline-flex w-fit shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Back to Find a partner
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
    <div className="w-full overflow-x-auto rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
      <table className="w-full min-w-[920px] border-collapse text-left text-sm">
        <thead className="bg-muted/60">
          <tr className="border-b border-border text-[0.675rem] font-semibold tracking-[0.06em] text-muted-foreground sm:text-[0.7875rem]">
            <th className="px-3 py-3 uppercase sm:px-4">Category</th>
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
              Partnership types they are open to
            </th>
            <th className="px-3 py-3 font-semibold normal-case tracking-normal sm:px-4">
              Open to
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
              className="group cursor-pointer border-b border-border last:border-b-0 transition-colors hover:bg-muted/40"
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
                  <div className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-muted">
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
              <td className="max-w-[240px] px-3 py-3 text-xs leading-snug text-muted-foreground sm:px-4">
                {brand.partnershipTypes.join(" · ")}
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-[11px] text-muted-foreground sm:px-4">
                {brand.openToLabel}
              </td>
              <td className="px-3 py-3 text-right sm:px-4">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onOpen(brand.id);
                  }}
                  className="inline-flex h-8 items-center gap-0.5 rounded-full bg-transparent px-2.5 text-[0.875rem] font-bold text-[#111827] transition hover:bg-black/5"
                >
                  View
                  <ChevronRight size={18} strokeWidth={2.75} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
      <div className="min-w-0 flex-1 text-center">
      <div className="mb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to opportunities
        </button>
        <span
          className="hidden h-4 w-0.5 bg-foreground/35 sm:block"
          aria-hidden
        />
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary transition hover:opacity-80"
        >
          Request introduction
          <ArrowRight size={16} />
        </button>
      </div>

      <section className="border-b border-border pb-5">
        <p className="text-sm font-semibold text-primary">BRAMSY</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Partnership opportunity
        </h1>
        <p className="mt-1 text-base font-medium text-foreground">
          A potential match for your brand
        </p>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Bramsy identified this opportunity based on your brand profile, latest
          partnership request and compatibility signals.
        </p>
      </section>

      <section className="grid gap-4 border-b border-border py-5 sm:grid-cols-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Category
          </h2>
          <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
            {opportunity.category}
          </p>
        </div>
        <div>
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

      <section className="border-b border-border py-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Match breakdown
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {breakdown.map((item) => (
            <li key={item.label}>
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

      <section className="grid gap-4 border-b border-border py-5 sm:grid-cols-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Market presence
          </h2>
          <p className="mt-1 text-base text-foreground">
            {opportunity.marketPresence}
          </p>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Audience profile
          </h2>
          <p className="mt-1 text-base text-foreground">
            {opportunity.audienceProfile}
          </p>
        </div>
      </section>

      <section className="border-b border-border py-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Partnership types they are open to
        </h2>
        <ul className="mx-auto mt-3 flex max-w-xl flex-col items-center gap-1.5">
          {opportunity.partnershipTypes.map((type) => (
            <li
              key={type}
              className="flex items-center gap-2 text-sm text-foreground"
            >
              <Check size={14} className="shrink-0 text-primary" />
              {type}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-b border-border py-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Partnership capacity
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">Open to:</p>
        <ul className="mt-1.5 flex flex-wrap justify-center gap-x-5 gap-y-1.5">
          {opportunity.openToPartners.map((count) => (
            <li
              key={count}
              className="flex items-center gap-2 text-sm text-foreground"
            >
              <Check size={14} className="shrink-0 text-primary" />
              {count} partner{count > 1 ? "s" : ""}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-b border-border py-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Why this opportunity was identified
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-foreground">
          {opportunity.why}
        </p>
      </section>

      <section className="pt-5">
        <h2 className="text-xl font-bold tracking-tight">
          Interested in exploring this partnership?
        </h2>
        <p className="mx-auto mt-1.5 max-w-xl text-sm text-muted-foreground">
          Request an introduction and Bramsy will connect both brands.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            className="rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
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
                partnershipTypes: opportunity.partnershipTypes,
                openToPartners: opportunity.openToPartners,
                why: opportunity.why,
              });
            }}
            className="rounded-full border border-border bg-transparent px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-black/5"
          >
            Download as PDF
          </button>
        </div>
      </section>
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
  const steps: SearchStep[] = ["types", "scope", "brands", "notes", "review"];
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
  children,
  onBack,
  onNext,
  nextDisabled,
  nextLabel = "Continue",
  nextVariant = "primary",
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
  nextVariant?: "primary" | "secondary";
}) {
  return (
    <section className="flex flex-1 flex-col">
      <header className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </header>

      <div className="flex-1">{children}</div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <button
          type="button"
          disabled={nextDisabled}
          onClick={onNext}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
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

function ChoiceRow({
  selected,
  label,
  onClick,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition",
        selected
          ? "border-primary bg-primary/8"
          : "border-border bg-card hover:border-primary/40",
      )}
    >
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-md border",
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
        className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </div>
  );
}

function CenteredCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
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
          className="mt-6 rounded-full bg-secondary px-8 py-3 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
        >
          Complete business profile
        </button>

        <div className="mt-10 rounded-2xl border border-border bg-card px-6 py-6 text-left shadow-[var(--shadow-card)] sm:px-8">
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
                className="flex items-start gap-2 text-sm text-foreground"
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
