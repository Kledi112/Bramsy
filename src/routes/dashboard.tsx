import { createFileRoute, redirect } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  DashboardHome,
  type DashboardPlaceholderState,
} from "@/components/dashboard/DashboardHome";
import { fetchMe, type AuthUser } from "@/lib/auth";

/**
 * Placeholder until business / partnership data exists.
 * Switch between: "no-business" | "no-partnerships" | "populated"
 */
const DASHBOARD_STATE: DashboardPlaceholderState = "populated";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    const user = await fetchMe();
    if (!user) {
      throw redirect({ to: "/login" });
    }
    return { user };
  },
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = Route.useRouteContext() as { user: AuthUser };

  return (
    <DashboardShell activeNav="main">
      <DashboardHome userName={user.fullName} state={DASHBOARD_STATE} />
    </DashboardShell>
  );
}
