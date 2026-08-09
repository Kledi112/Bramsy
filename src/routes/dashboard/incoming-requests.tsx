import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { UserAccountMenu } from "@/components/dashboard/UserAccountMenu";
import type { AuthUser } from "@/lib/auth";
import { downloadOpportunityPdf } from "@/lib/opportunityPdf";
import { cn } from "@/lib/utils";

type IncomingRequestsSearch = {
  id?: string;
};

export const Route = createFileRoute("/dashboard/incoming-requests")({
  validateSearch: (search: Record<string, unknown>): IncomingRequestsSearch => {
    const rawId =
      typeof search.id === "string"
        ? search.id
        : typeof search.id === "number"
          ? String(search.id)
          : undefined;
    return {
      id: rawId?.replace(/^["']|["']$/g, ""),
    };
  },
  component: IncomingRequestsPage,
});

type RequestStatus = "new" | "reviewed" | "declined";

type IncomingRequest = {
  id: string;
  category: string;
  match: number;
  type: string;
  description: string;
  date: string;
  initial: string;
  status: RequestStatus;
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

const well =
  "rounded-2xl bg-[#e0e4ea] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.45),inset_0_1px_2px_rgb(17_24_39_/_0.06)]";

const DEFAULT_WHY =
  "Strong audience alignment, complementary product potential and compatible brand positioning make this a promising partnership opportunity.";

/** Placeholder data — replace with API-backed requests later */
const PLACEHOLDER_REQUESTS: IncomingRequest[] = [
  {
    id: "req-1",
    category: "Clean beauty",
    match: 87,
    type: "Co-marketing",
    description: "Overlapping EU skincare audience",
    date: "20/07/2026",
    initial: "C",
    status: "new",
    audienceFit: 90,
    productFit: 88,
    businessScaleFit: 82,
    digitalPresenceFit: 79,
    marketPresence: "Germany · France · Netherlands",
    audienceProfile: "Female · 25–40",
    campaigns: ["Co-marketing", "Partner audience exchange"],
    scales: ["2 brands"],
    channels: ["Email", "Website & online store", "Social media"],
    why: DEFAULT_WHY,
  },
  {
    id: "req-2",
    category: "Lifestyle",
    match: 43,
    type: "Commerce bundle",
    description: "Complementary retail fit",
    date: "19/07/2026",
    initial: "L",
    status: "new",
    audienceFit: 48,
    productFit: 52,
    businessScaleFit: 40,
    digitalPresenceFit: 35,
    marketPresence: "UK · Ireland",
    audienceProfile: "Mixed · 22–35",
    campaigns: ["Commerce bundle", "Partner rewards"],
    scales: ["2 brands", "3 brands"],
    channels: ["Website & online store", "Social media", "Paid advertising"],
    why: "Some retail complementarity, but audience overlap and digital presence signals are weaker than other open requests.",
  },
  {
    id: "req-3",
    category: "F&B",
    match: 91,
    type: "Rewards collab",
    description: "Shared café audience",
    date: "17/07/2026",
    initial: "F",
    status: "reviewed",
    audienceFit: 93,
    productFit: 86,
    businessScaleFit: 88,
    digitalPresenceFit: 84,
    marketPresence: "Netherlands · Belgium",
    audienceProfile: "Mixed · 25–50",
    campaigns: ["Rewards collab", "Partner bundle"],
    scales: ["2 brands"],
    channels: [
      "Email",
      "Loyalty & customer accounts",
      "Packaging, flyers & QR codes",
    ],
    why: DEFAULT_WHY,
  },
  {
    id: "req-4",
    category: "Wellness",
    match: 82,
    type: "Partner bundle",
    description: "Recovery + skincare overlap",
    date: "15/07/2026",
    initial: "W",
    status: "new",
    audienceFit: 84,
    productFit: 80,
    businessScaleFit: 78,
    digitalPresenceFit: 81,
    marketPresence: "Germany · Austria · Switzerland",
    audienceProfile: "Mixed · 28–45",
    campaigns: ["Partner bundle", "Co-marketing"],
    scales: ["2 brands"],
    channels: ["Email", "Social media", "Post-purchase"],
    why: DEFAULT_WHY,
  },
  {
    id: "req-5",
    category: "Jewellery",
    match: 76,
    type: "Partner audience exchange",
    description: "Premium gifting audience",
    date: "12/07/2026",
    initial: "J",
    status: "reviewed",
    audienceFit: 79,
    productFit: 74,
    businessScaleFit: 72,
    digitalPresenceFit: 70,
    marketPresence: "UK · France",
    audienceProfile: "Female · 25–45",
    campaigns: ["Partner audience exchange"],
    scales: ["2 brands", "3 brands"],
    channels: ["Email", "Website & online store", "Paid advertising"],
    why: DEFAULT_WHY,
  },
  {
    id: "req-6",
    category: "Home & living",
    match: 58,
    type: "Commerce bundle",
    description: "Interior design adjacent",
    date: "10/07/2026",
    initial: "H",
    status: "declined",
    audienceFit: 55,
    productFit: 60,
    businessScaleFit: 52,
    digitalPresenceFit: 48,
    marketPresence: "Netherlands · Belgium · Germany",
    audienceProfile: "Mixed · 30–55",
    campaigns: ["Commerce bundle"],
    scales: ["2 brands"],
    channels: ["Website & online store", "Social media"],
    why: "Category adjacency is interesting, but audience and digital presence alignment sit below our current bar.",
  },
  {
    id: "req-7",
    category: "Accessories",
    match: 88,
    type: "Co-marketing",
    description: "Fashion-forward EU shoppers",
    date: "08/07/2026",
    initial: "A",
    status: "new",
    audienceFit: 90,
    productFit: 85,
    businessScaleFit: 84,
    digitalPresenceFit: 86,
    marketPresence: "France · Italy · Spain",
    audienceProfile: "Female · 20–35",
    campaigns: ["Co-marketing", "Partner rewards"],
    scales: ["2 brands"],
    channels: ["Social media", "Email", "Packaging, flyers & QR codes"],
    why: DEFAULT_WHY,
  },
  {
    id: "req-8",
    category: "Books & lifestyle",
    match: 71,
    type: "Partner rewards",
    description: "Mindful living community",
    date: "05/07/2026",
    initial: "B",
    status: "reviewed",
    audienceFit: 73,
    productFit: 70,
    businessScaleFit: 68,
    digitalPresenceFit: 66,
    marketPresence: "UK · Netherlands",
    audienceProfile: "Mixed · 28–50",
    campaigns: ["Partner rewards", "Customer reactivation"],
    scales: ["2 brands", "3 brands"],
    channels: ["Email", "Loyalty & customer accounts"],
    why: DEFAULT_WHY,
  },
  {
    id: "req-9",
    category: "Pet care",
    match: 39,
    type: "Partner bundle",
    description: "Limited brand overlap",
    date: "02/07/2026",
    initial: "P",
    status: "declined",
    audienceFit: 35,
    productFit: 42,
    businessScaleFit: 38,
    digitalPresenceFit: 40,
    marketPresence: "United States",
    audienceProfile: "Mixed · 25–45",
    campaigns: ["Partner bundle"],
    scales: ["2 brands"],
    channels: ["Email", "Social media"],
    why: "Audience and category fit are too weak to pursue right now.",
  },
];

const REQUESTS_PER_PAGE = 5;

type StatusFilter = "all" | RequestStatus;

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "reviewed", label: "Reviewed" },
  { id: "declined", label: "Declined" },
];

const STATUS_LABEL: Record<RequestStatus, string> = {
  new: "New",
  reviewed: "Reviewed",
  declined: "Declined",
};

function matchPercentClass(value: number) {
  return value > 85 ? "text-primary" : "text-secondary";
}

function IncomingRequestsPage() {
  const { id } = Route.useSearch();
  const navigate = useNavigate({ from: "/dashboard/incoming-requests" });
  const { user } = Route.useRouteContext() as { user: AuthUser };
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);

  const requests =
    statusFilter === "all"
      ? PLACEHOLDER_REQUESTS
      : PLACEHOLDER_REQUESTS.filter((r) => r.status === statusFilter);

  const newCount = PLACEHOLDER_REQUESTS.filter((r) => r.status === "new").length;
  const totalPages = Math.max(
    1,
    Math.ceil(requests.length / REQUESTS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * REQUESTS_PER_PAGE;
  const pageItems = requests.slice(pageStart, pageStart + REQUESTS_PER_PAGE);
  const fillPage = pageItems.length >= REQUESTS_PER_PAGE;

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  if (id) {
    const request = PLACEHOLDER_REQUESTS.find((item) => item.id === id);
    if (!request) {
      return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Request not found</h1>
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t find request {id}.
          </p>
          <button
            type="button"
            onClick={() => {
              void navigate({ to: "/dashboard/incoming-requests", search: {} });
            }}
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Back to Incoming requests
          </button>
        </div>
      );
    }

    return (
      <RequestDetailView
        request={request}
        onBack={() => {
          void navigate({ to: "/dashboard/incoming-requests", search: {} });
        }}
      />
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 pb-3 md:min-h-0 md:flex-1 md:overflow-hidden">
      <header className="flex shrink-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:truncate sm:text-2xl md:text-3xl">
            Incoming requests
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {PLACEHOLDER_REQUESTS.length} requests · {newCount} new
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/dashboard/find-a-partner"
            className="hidden rounded-full bg-secondary px-5 py-2 text-sm font-semibold text-secondary-foreground transition hover:opacity-90 sm:inline-flex"
          >
            Find a partner
          </Link>
          <UserAccountMenu
            name={user.fullName}
            avatarUrl={user.avatarUrl}
            avatarClassName="h-9 w-9 text-sm sm:h-10 sm:w-10"
          />
        </div>
      </header>

      <section className="shrink-0">
        <div
          className="scrollbar-hide flex min-h-10 shrink-0 items-end gap-x-5 overflow-x-auto border-b border-black/10"
          role="tablist"
          aria-label="Request status"
        >
          {STATUS_FILTERS.map((filter) => {
            const selected = statusFilter === filter.id;
            const count =
              filter.id === "all"
                ? PLACEHOLDER_REQUESTS.length
                : PLACEHOLDER_REQUESTS.filter((r) => r.status === filter.id)
                    .length;

            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setStatusFilter(filter.id);
                  setPage(1);
                }}
                className={cn(
                  "-mb-px shrink-0 border-b-2 pb-2 text-sm font-semibold whitespace-nowrap transition-colors",
                  selected
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {filter.label}{" "}
                <span
                  className={cn(
                    "tabular-nums",
                    selected ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="relative flex w-full flex-col md:min-h-0 md:flex-1 md:overflow-hidden">
        {requests.length === 0 ? (
          <ul className="flex w-full flex-col rounded-lg bg-white md:min-h-0 md:flex-1">
            <li className="flex flex-col items-center justify-center py-12 text-center md:flex-1">
              <p className="text-sm text-muted-foreground">
                No requests in this status.
              </p>
            </li>
          </ul>
        ) : (
          <>
            <ul
              className={cn(
                "flex min-w-0 w-full flex-col divide-y divide-black/10 rounded-lg bg-white",
                fillPage
                  ? "md:min-h-0 md:flex-1 md:overflow-hidden"
                  : "shrink-0",
              )}
            >
              {pageItems.map((request) => (
                <li
                  key={request.id}
                  className={cn(
                    "flex flex-col",
                    fillPage && "md:min-h-0 md:flex-1",
                  )}
                >
                  <RequestRow request={request} fillPage={fillPage} />
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <nav
                className="mt-2.5 flex shrink-0 items-center justify-center gap-4 pb-1"
                aria-label="Request pages"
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
      </div>
    </div>
  );
}

function RequestRow({
  request,
  fillPage,
}: {
  request: IncomingRequest;
  fillPage: boolean;
}) {
  const navigate = useNavigate({ from: "/dashboard/incoming-requests" });
  const strongMatch = request.match >= 70;

  const openRequest = () => {
    void navigate({
      to: "/dashboard/incoming-requests",
      search: { id: request.id },
    });
  };

  return (
    <button
      type="button"
      onClick={openRequest}
      className={cn(
        "group flex w-full flex-col gap-3 overflow-hidden px-4 py-3.5 text-left transition-colors hover:bg-black/[0.03] sm:flex-row sm:items-center sm:gap-4 sm:px-[1.4375rem] sm:py-[1.15rem] lg:gap-5",
        fillPage && "md:min-h-0 md:flex-1 md:py-[0.71875rem]",
      )}
    >
      <div className="flex min-w-0 flex-[1.4] items-center gap-2.5 overflow-hidden">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
            strongMatch
              ? "bg-primary/15 text-primary"
              : "bg-black/5 text-muted-foreground",
          )}
          aria-hidden
        >
          {request.initial}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2 sm:block">
            <p className="truncate text-sm font-bold tracking-tight text-foreground">
              [{request.category}]
            </p>
            <div className="shrink-0 sm:hidden">
              <StatusPill status={request.status} />
            </div>
          </div>
          <p className="truncate text-[11px] text-muted-foreground">
            <span className="font-medium text-foreground/70">{request.type}</span>
            {" · "}
            {request.description}
          </p>
        </div>
      </div>

      <div className="hidden flex-1 items-center justify-center sm:flex sm:-translate-x-24 lg:-translate-x-36">
        <StatusPill status={request.status} />
      </div>

      <div className="flex items-end justify-between gap-3 sm:flex-1 sm:flex-col sm:items-center sm:justify-center sm:-translate-x-24 lg:-translate-x-36">
        <div className="text-left sm:text-center">
          <p className="text-xs text-muted-foreground">Match</p>
          <p
            className={cn(
              "mt-0.5 text-lg font-bold tracking-tight tabular-nums",
              strongMatch ? "text-primary" : "text-secondary",
            )}
          >
            {request.match}%
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Received {request.date}
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#111827] transition group-hover:underline sm:hidden">
          Review
          <ArrowRight size={14} className="opacity-70" />
        </span>
      </div>

      <span className="hidden shrink-0 items-center gap-1 self-start text-sm font-semibold text-[#111827] transition group-hover:underline sm:inline-flex sm:-translate-x-14 sm:ml-auto sm:self-center lg:-translate-x-20">
        Review
        <ArrowRight size={14} className="opacity-70" />
      </span>
    </button>
  );
}

function RequestDetailView({
  request,
  onBack,
}: {
  request: IncomingRequest;
  onBack: () => void;
}) {
  const breakdown = [
    { label: "Audience fit", value: request.audienceFit },
    { label: "Product fit", value: request.productFit },
    { label: "Business scale fit", value: request.businessScaleFit },
    { label: "Digital presence fit", value: request.digitalPresenceFit },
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
              <span className="hidden sm:inline">Back to Incoming requests</span>
            </button>
            <span
              className="hidden h-4 w-0.5 bg-foreground/35 sm:block"
              aria-hidden
            />
            <button
              type="button"
              className="hidden items-center gap-1.5 text-sm font-medium text-secondary transition hover:opacity-80 sm:inline-flex"
            >
              Accept partnership
              <ArrowRight size={16} />
            </button>
          </div>

          <section className="relative border-b border-black/10 pb-5">
            <p className="text-sm font-semibold text-primary">BRAMSY</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Incoming partnership request
            </h1>
            <p className="mt-1 text-base font-medium text-foreground">
              A brand wants to partner with you
            </p>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Review this request based on category fit, audience alignment and
              the partnership formats they are open to.
            </p>
          </section>

          <section className="relative grid gap-3 border-b border-black/10 py-5 sm:grid-cols-2">
            <div className="rounded-xl bg-[#eceff3]/55 px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Category
              </h2>
              <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
                {request.category}
              </p>
            </div>
            <div className="rounded-xl bg-[#eceff3]/55 px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Overall match
              </h2>
              <p
                className={cn(
                  "mt-1 text-3xl font-bold tracking-tight",
                  matchPercentClass(request.match),
                )}
              >
                {request.match}%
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
                {request.marketPresence}
              </p>
            </div>
            <div className="rounded-xl bg-[#eceff3]/55 px-4 py-3 text-left sm:text-center">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Audience profile
              </h2>
              <p className="mt-1 text-base text-foreground">
                {request.audienceProfile}
              </p>
            </div>
          </section>

          <section className="relative border-b border-black/10 py-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Campaigns they are open to
            </h2>
            <ul className="mx-auto mt-3 flex max-w-xl flex-col items-center gap-1.5">
              {request.campaigns.map((campaign) => (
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
              {request.scales.map((scale) => (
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
              {request.channels.map((channel) => (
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
              Why this request was sent
            </h2>
            <p className="mx-auto mt-2 max-w-2xl rounded-xl bg-[#eceff3]/55 px-4 py-3 text-sm leading-relaxed text-foreground">
              {request.why}
            </p>
          </section>

          <section className="relative pt-5">
            <h2 className="text-xl font-bold tracking-tight">
              Ready to move forward with this partnership?
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-sm text-muted-foreground">
              Accept the partnership and Bramsy will open a shared campaign
              workspace for both brands.
            </p>
            <div className="mt-4 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
              <button
                type="button"
                className="w-full rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground transition hover:opacity-90 sm:w-auto"
              >
                Accept partnership
              </button>
              <button
                type="button"
                onClick={() => {
                  void downloadOpportunityPdf({
                    searchId: request.id,
                    category: request.category,
                    match: request.match,
                    audienceFit: request.audienceFit,
                    productFit: request.productFit,
                    businessScaleFit: request.businessScaleFit,
                    digitalPresenceFit: request.digitalPresenceFit,
                    marketPresence: request.marketPresence,
                    audienceProfile: request.audienceProfile,
                    campaigns: request.campaigns,
                    scales: request.scales,
                    channels: request.channels,
                    why: request.why,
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

function StatusPill({ status }: { status: RequestStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        status === "new" && "bg-secondary text-secondary-foreground",
        status === "reviewed" && "bg-primary/15 text-primary",
        status === "declined" && "bg-black/10 text-foreground",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
