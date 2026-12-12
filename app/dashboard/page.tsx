import { OverviewClient } from "@/components/dashboard/overview-client";

export const metadata = { title: "Dashboard Overview" };
export const dynamic = "force-dynamic";

export default function DashboardPage() {
  return <OverviewClient />;
}
