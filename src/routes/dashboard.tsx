import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { BramsyLoadingOverlay } from "@/components/BramsyLoader";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { fetchMe } from "@/lib/auth";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    const user = await fetchMe();
    if (!user) {
      throw redirect({ to: "/login" });
    }
    return { user };
  },
  pendingComponent: DashboardPending,
  component: DashboardLayout,
});

function DashboardPending() {
  return <BramsyLoadingOverlay label="Loading dashboard" />;
}

function DashboardLayout() {
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}
