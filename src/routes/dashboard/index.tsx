import { createFileRoute } from "@tanstack/react-router";
import {
  DashboardHome,
  type DashboardPlaceholderState,
} from "@/components/dashboard/DashboardHome";
import type { AuthUser } from "@/lib/auth";

/**
 * Placeholder until business / partnership data exists.
 * Switch between: "no-business" | "no-partnerships" | "populated"
 */
const DASHBOARD_STATE: DashboardPlaceholderState = "populated";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardIndexPage,
});

function DashboardIndexPage() {
  const { user } = Route.useRouteContext() as { user: AuthUser };

  return (
    <DashboardHome
      userName={user.fullName}
      avatarUrl={user.avatarUrl}
      state={DASHBOARD_STATE}
    />
  );
}
