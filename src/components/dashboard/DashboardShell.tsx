import type { ReactNode } from "react";
import {
  BarChart3,
  Handshake,
  LayoutDashboard,
  ListTodo,
  Megaphone,
  Settings,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "main", label: "Main screen", icon: LayoutDashboard },
  { id: "today-focus", label: "Today's focus", icon: ListTodo },
  { id: "find-partner", label: "Find a partner", icon: Sparkles },
  { id: "campaigns", label: "Active campaigns", icon: Handshake },
  { id: "requests", label: "Incoming requests", icon: Megaphone },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

type DashboardShellProps = {
  children: ReactNode;
  /** Placeholder until other panels are built */
  activeNav?: (typeof navItems)[number]["id"];
};

export function DashboardShell({
  children,
  activeNav = "main",
}: DashboardShellProps) {
  return (
    <div className="flex h-dvh overflow-hidden bg-[#eceff3] text-foreground">
      <aside className="flex w-16 shrink-0 flex-col items-center border-r border-black/10 bg-[#e8ebf0] py-4 sm:w-[72px]">
        <img
          src="/icon.png"
          alt="Bramsy"
          className="mb-6 h-16 w-16 object-contain"
        />

        <nav className="flex flex-1 flex-col items-center gap-2.5" aria-label="Dashboard">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = id === activeNav;
            return (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                  active
                    ? "bg-[#1f2937] text-white"
                    : "text-[#374151] hover:bg-black/5",
                )}
              >
                <Icon size={18} strokeWidth={1.75} />
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col px-5 py-4 sm:px-8 sm:py-5 lg:px-10">
        {children}
      </div>
    </div>
  );
}
