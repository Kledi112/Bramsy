import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Handshake,
  LayoutDashboard,
  Megaphone,
  Settings,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "main", label: "Main screen", icon: LayoutDashboard, to: "/dashboard" },
  {
    id: "find-partner",
    label: "Find a partner",
    icon: Sparkles,
    to: "/dashboard/find-a-partner",
  },
  {
    id: "campaigns",
    label: "Active campaigns",
    icon: Handshake,
    to: "/dashboard/active-campaigns",
  },
  {
    id: "requests",
    label: "Incoming requests",
    icon: Megaphone,
    to: "/dashboard/incoming-requests",
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
    to: "/dashboard/analytics",
  },
  {
    id: "settings",
    label: "Settings",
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

  return (
    <div className="flex h-dvh overflow-hidden bg-[#eceff3] text-foreground">
      <aside className="relative flex w-16 shrink-0 flex-col items-center border-r border-black/10 bg-[#e8ebf0] py-4 sm:w-[72px]">
        <img
          src="/icon.svg"
          alt="Bramsy"
          className="pointer-events-none absolute top-4 h-16 w-16 object-contain"
        />

        <nav className="flex h-full flex-col items-center justify-center gap-2.5" aria-label="Dashboard">
          {navItems.map((item) => {
            const { id, label, icon: Icon } = item;
            const to = "to" in item ? item.to : undefined;
            const active = to ? isNavActive(pathname, to) : false;
            const className = cn(
              "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
              active
                ? "bg-[#111827] text-white"
                : "text-[#374151] hover:bg-black/5",
            );

            if (to) {
              return (
                <Link
                  key={id}
                  to={to}
                  title={label}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={className}
                >
                  <Icon size={18} strokeWidth={1.75} />
                </Link>
              );
            }

            return (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                className={className}
              >
                <Icon size={18} strokeWidth={1.75} />
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="scrollbar-hide flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto px-5 py-3 sm:px-8 sm:py-4 lg:px-10">
        {children}
      </div>
    </div>
  );
}
