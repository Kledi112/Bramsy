import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import {
  BarChart3,
  Handshake,
  LayoutDashboard,
  Megaphone,
  Settings,
  Sparkles,
} from "lucide-react";
import { BramsyLoadingOverlay } from "@/components/BramsyLoader";
import { useDashboardSectionLoading } from "@/hooks/useDashboardSectionLoading";
import { cn } from "@/lib/utils";

const navItems = [
  {
    id: "main",
    label: "Main screen",
    shortLabel: "Home",
    icon: LayoutDashboard,
    to: "/dashboard",
  },
  {
    id: "find-partner",
    label: "Find a partner",
    shortLabel: "Find",
    icon: Sparkles,
    to: "/dashboard/find-a-partner",
  },
  {
    id: "campaigns",
    label: "Active campaigns",
    shortLabel: "Campaigns",
    icon: Handshake,
    to: "/dashboard/active-campaigns",
  },
  {
    id: "requests",
    label: "Incoming requests",
    shortLabel: "Requests",
    icon: Megaphone,
    to: "/dashboard/incoming-requests",
  },
  {
    id: "analytics",
    label: "Analytics",
    shortLabel: "Analytics",
    icon: BarChart3,
    to: "/dashboard/analytics",
  },
  {
    id: "settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: Settings,
    to: "/dashboard/settings",
  },
] as const;

type DashboardShellProps = {
  children: ReactNode;
};

function isNavActive(pathname: string, to: string) {
  if (to === "/dashboard") {
    return pathname === "/dashboard" || pathname === "/dashboard/";
  }
  if (to === "/dashboard/active-campaigns") {
    return (
      pathname === to ||
      pathname.startsWith(`${to}/`) ||
      pathname.startsWith("/dashboard/campaigns/")
    );
  }
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { loading: sectionLoading, startLoading } =
    useDashboardSectionLoading();

  const onSectionNav = (to: string) => {
    if (!isNavActive(pathname, to)) startLoading();
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#eceff3] text-foreground md:flex-row">
      <aside className="relative z-50 hidden w-16 shrink-0 flex-col items-center border-r border-black/10 bg-[#e8ebf0] py-4 md:flex md:w-[72px]">
        <img
          src="/icon.svg"
          alt="Bramsy"
          className="pointer-events-none absolute top-4 h-16 w-16 object-contain"
        />

        <nav
          className="flex h-full flex-col items-center justify-center gap-2.5"
          aria-label="Dashboard"
        >
          {navItems.map((item) => {
            const { id, label, icon: Icon, to } = item;
            const active = isNavActive(pathname, to);
            return (
              <Link
                key={id}
                to={to}
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                activeOptions={to === "/dashboard" ? { exact: true } : undefined}
                onClick={() => onSectionNav(to)}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                  active
                    ? "bg-[#111827] text-white"
                    : "text-[#374151] hover:bg-black/5",
                )}
              >
                <Icon size={18} strokeWidth={1.75} />
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="scrollbar-hide relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-4 py-3 pb-[calc(7rem+env(safe-area-inset-bottom,0px))] md:px-8 md:py-4 md:pb-4 lg:px-10">
        {children}
      </div>

      <AnimatePresence>
        {sectionLoading ? (
          <BramsyLoadingOverlay
            key="dashboard-section-loader"
            variant="fullscreen"
            label="Loading section"
            className="z-40 md:left-[72px]"
          />
        ) : null}
      </AnimatePresence>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-[#e8ebf0]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        aria-label="Dashboard"
      >
        <div className="flex items-stretch justify-around px-0.5 pt-1.5 pb-1">
          {navItems.map((item) => {
            const { id, label, shortLabel, icon: Icon, to } = item;
            const active = isNavActive(pathname, to);
            return (
              <Link
                key={id}
                to={to}
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                activeOptions={to === "/dashboard" ? { exact: true } : undefined}
                onClick={() => onSectionNav(to)}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-0.5 py-1 transition-colors",
                  active ? "text-[#111827]" : "text-[#6b7280]",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                    active ? "bg-[#111827] text-white" : "bg-transparent",
                  )}
                >
                  <Icon size={17} strokeWidth={1.75} />
                </span>
                <span
                  className={cn(
                    "max-w-full truncate text-[10px] leading-tight",
                    active ? "font-semibold" : "font-medium",
                  )}
                >
                  {shortLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
